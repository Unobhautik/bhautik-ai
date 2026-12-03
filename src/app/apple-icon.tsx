import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS rounds the corners itself, so the tile is a plain square.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#121211" }}>
        <svg width="118" height="118" viewBox="4 3 25 25">
          <path d="M10 6 V25.5" stroke="#fafaf7" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <circle cx="16.5" cy="19" r="6.5" fill="none" stroke="#fafaf7" strokeWidth="3.4" />
          <circle cx="18.2" cy="17.3" r="2.1" fill="#ff4d00" />
        </svg>
      </div>
    ),
    size
  );
}
