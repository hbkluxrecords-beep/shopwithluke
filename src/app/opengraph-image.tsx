import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site.config";

export const alt = `${site.creator.brand}: ${site.creator.name}, product video creator`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "src/app/_og");
const display = await readFile(join(fontDir, "archivo-narrow-latin-700-normal.woff"));
const serif = await readFile(join(fontDir, "newsreader-latin-400-italic.woff"));

export default async function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: "#0c0b0a",
        color: "#f1eadf",
        padding: "64px 72px",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -120,
          top: -140,
          width: 900,
          height: 900,
          display: "flex",
          backgroundImage:
            "radial-gradient(circle, rgba(110,139,255,0.38) 0%, rgba(110,139,255,0.1) 40%, rgba(12,11,10,0) 70%)",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Archivo Narrow",
            fontSize: 104,
            lineHeight: 0.9,
            letterSpacing: -2,
          }}
        >
          <span>I turn products</span>
          <span>into content</span>
          <span>worth watching.</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
          <span style={{ fontFamily: "Archivo Narrow", fontSize: 40 }}>{site.creator.brand}</span>
          <span style={{ fontFamily: "Newsreader", fontSize: 30, color: "#a39c91" }}>
            {site.creator.handle} on TikTok
          </span>
        </div>
      </div>
      <div
        style={{
          width: 270,
          height: 480,
          marginTop: 10,
          display: "flex",
          border: "2px solid rgba(241,234,223,0.85)",
          backgroundImage:
            "linear-gradient(160deg, rgba(110,139,255,0.55) 0%, rgba(40,52,110,0.9) 55%, rgba(22,20,18,1) 100%)",
        }}
      />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Archivo Narrow", data: display, style: "normal", weight: 700 },
        { name: "Newsreader", data: serif, style: "italic", weight: 400 },
      ],
    },
  );
}
