import "server-only";
import type { InquiryMeta, InquiryPayload, InquiryTransport } from "./types";

/**
 * Picks the backend that receives inquiries.
 *
 * Today there is one built-in option: a webhook. Set INQUIRY_WEBHOOK_URL and
 * every valid inquiry is POSTed there as JSON. If nothing is configured this
 * returns null, and the API answers 503 "not_configured" so the form can tell
 * the visitor plainly that nothing was sent.
 *
 * To add another backend (Supabase, an email API, a CRM), write an object that
 * implements InquiryTransport and return it here.
 */
export function getInquiryTransport(): InquiryTransport | null {
  const webhookUrl = process.env.INQUIRY_WEBHOOK_URL?.trim();
  if (webhookUrl) return createWebhookTransport(webhookUrl, process.env.INQUIRY_WEBHOOK_SECRET);
  return null;
}

/**
 * Sends:
 *   POST <INQUIRY_WEBHOOK_URL>
 *   Authorization: Bearer <INQUIRY_WEBHOOK_SECRET>   (only when set)
 *   Content-Type: application/json
 *   { "type": "collaboration_inquiry", "version": 1, "receivedAt": "...", "referer": "...", "inquiry": { ...InquiryPayload } }
 *
 * Any 2xx counts as delivered. A JSON body with an "id" is passed back.
 */
function createWebhookTransport(url: string, secret?: string): InquiryTransport {
  return {
    name: "webhook",
    async send(inquiry: InquiryPayload, meta: InquiryMeta) {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(secret ? { Authorization: `Bearer ${secret}` } : {}),
        },
        body: JSON.stringify({
          type: "collaboration_inquiry",
          version: 1,
          receivedAt: meta.receivedAt,
          referer: meta.referer,
          inquiry,
        }),
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });

      if (!response.ok) {
        return { ok: false as const, message: `Webhook responded ${response.status}` };
      }

      let id: string | undefined;
      try {
        const body: unknown = await response.json();
        if (body && typeof body === "object" && "id" in body) id = String(body.id);
      } catch {
        // A 2xx without a JSON body is still a delivery.
      }
      return { ok: true as const, id };
    },
  };
}
