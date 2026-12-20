import { site } from "@/content/site.config";
import { getInquiryTransport } from "@/lib/inquiry/transport";
import type { InquiryResponse } from "@/lib/inquiry/types";
import { validateInquiry } from "@/lib/inquiry/validate";

/**
 * POST /api/inquiry
 *
 * Validates a collaboration inquiry and hands it to the configured backend.
 * It never reports success unless that backend accepted the inquiry.
 *
 * Responses (JSON, see InquiryResponse):
 *   200 { ok: true, id? }                       delivered
 *   400 { ok: false, code: "invalid", fieldErrors }
 *   413 { ok: false, code: "invalid" }           body too large
 *   503 { ok: false, code: "not_configured" }    no backend set up yet
 *   502 { ok: false, code: "upstream_error" }    backend failed
 *
 * Rate limiting is not handled here. Add it at the platform or backend layer
 * (see README, "Remaining integration work").
 */

const MAX_BODY_BYTES = 16_000;

function json(body: InquiryResponse, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ ok: false, code: "invalid", message: "The inquiry is too long." }, 413);
  }

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return json({ ok: false, code: "invalid", message: "The request wasn't valid JSON." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return json({ ok: false, code: "invalid", message: "The request wasn't valid." }, 400);
  }

  const fields = input as Record<string, unknown>;

  // Honeypot: a field people never see. Bots that fill it are refused,
  // and nobody is told the message was sent.
  if (typeof fields.website === "string" && fields.website.trim() !== "") {
    return json({ ok: false, code: "invalid", message: "The inquiry couldn't be accepted." }, 400);
  }

  const result = validateInquiry(fields, site.inquiry.budgets);
  if (!result.ok) {
    return json(
      {
        ok: false,
        code: "invalid",
        message: "Some details need fixing.",
        fieldErrors: result.errors,
      },
      400,
    );
  }

  const transport = getInquiryTransport();
  if (!transport) {
    return json(
      {
        ok: false,
        code: "not_configured",
        message: "The inquiry form isn't connected to a backend yet, so nothing was sent.",
      },
      503,
    );
  }

  try {
    const delivered = await transport.send(result.data, {
      receivedAt: new Date().toISOString(),
      referer: request.headers.get("referer") ?? undefined,
    });
    if (!delivered.ok) {
      console.error(`[inquiry] ${transport.name} refused the inquiry: ${delivered.message}`);
      return json(
        { ok: false, code: "upstream_error", message: "The inquiry couldn't be delivered." },
        502,
      );
    }
    return json({ ok: true, id: delivered.id }, 200);
  } catch (error) {
    // Log the failure, never the inquiry contents.
    console.error(
      `[inquiry] ${transport.name} failed:`,
      error instanceof Error ? error.message : "unknown error",
    );
    return json(
      { ok: false, code: "upstream_error", message: "The inquiry couldn't be delivered." },
      502,
    );
  }
}
