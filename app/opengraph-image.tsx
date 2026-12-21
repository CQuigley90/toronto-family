import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/* The picture that shows when the link is texted or posted. */
export const alt = "The Quigley Family: Mike and Esther Quigley's family tree, stories and memories";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (f: string) => readFile(join(process.cwd(), "node_modules/@fontsource/spectral/files", f));

export default async function OgImage() {
  const [regular, medium, italic] = await Promise.all([font("spectral-latin-400-normal.woff"), font("spectral-latin-500-normal.woff"), font("spectral-latin-400-italic.woff")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f6f7f4", fontFamily: "Spectral", color: "#1c2433" }}>
        <div style={{ width: 22, height: "100%", background: "#1f5a43" }} />
        <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "0 72px", gap: 64 }}>
          <svg width="300" height="300" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" fill="#ffffff" stroke="#a8502a" strokeWidth="2.5" />
            <path d="M50.0 16.0A33 33 0 0 1 50.0 69.0A33 33 0 0 1 50.0 16.0Z" fill="none" stroke="#1f5a43" strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M81.2 70.0A33 33 0 0 1 35.3 43.5A33 33 0 0 1 81.2 70.0Z" fill="none" stroke="#1f5a43" strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M18.8 70.0A33 33 0 0 1 64.7 43.5A33 33 0 0 1 18.8 70.0Z" fill="none" stroke="#1f5a43" strokeWidth="3.4" strokeLinejoin="round" />
            <circle cx="50" cy="52" r="5" fill="#a8502a" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 84, fontWeight: 500, lineHeight: 1.02, letterSpacing: -1 }}>The Quigley Family</div>
            <div style={{ fontSize: 38, fontStyle: "italic", color: "#4a5263", marginTop: 18, lineHeight: 1.25 }}>Mike &amp; Esther Quigley&apos;s family tree, stories and memories</div>
            <div style={{ display: "flex", marginTop: 34, fontSize: 27, color: "#1f5a43" }}>From Ireland to Chicago and Tucson</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Spectral", data: regular, weight: 400, style: "normal" },
        { name: "Spectral", data: medium, weight: 500, style: "normal" },
        { name: "Spectral", data: italic, weight: 400, style: "italic" },
      ],
    },
  );
}
