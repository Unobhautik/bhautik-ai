import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Bhautik Prajapati, AI engineer. I build AI that people actually use.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#121211";
const PAPER = "#fafaf7";
const SOFT = "#5b5954";

export default async function OpengraphImage() {
  const [regular, italic] = await Promise.all([
    readFile(join(process.cwd(), "public/fonts/fraunces-latin-400-normal.woff")),
    readFile(join(process.cwd(), "public/fonts/fraunces-latin-400-italic.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: PAPER,
          color: INK,
          padding: "64px 80px",
          fontFamily: "Fraunces",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="40" height="55" viewBox="8 4 17 23.5">
            <path d="M10 6 V25.5" stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <circle cx="16.5" cy="19" r="6.5" fill="none" stroke={INK} strokeWidth="3.4" />
            <circle cx="18.2" cy="17.3" r="2.1" fill="#ff4d00" />
          </svg>
          <span style={{ fontSize: 30, letterSpacing: "-0.01em" }}>Bhautik Prajapati</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", fontSize: 112, lineHeight: 0.98, letterSpacing: "-0.035em" }}>
          <span>I build AI that people</span>
          <span style={{ fontStyle: "italic" }}>actually use.</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: SOFT }}>
          <span>AI engineer · LLM apps, agents and RAG</span>
          <span>Ahmedabad, India</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Fraunces", data: regular, style: "normal", weight: 400 },
        { name: "Fraunces", data: italic, style: "italic", weight: 400 },
      ],
    }
  );
}
