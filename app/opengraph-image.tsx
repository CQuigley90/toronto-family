import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/* The picture that shows when the link is texted or posted. */
export const alt = "The Toronto Family: Raymond and Rose Marie Toronto's family tree, stories and memories";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (f: string) => readFile(join(process.cwd(), "node_modules/@fontsource/spectral/files", f));

export default async function OgImage() {
  const [regular, medium, italic] = await Promise.all([font("spectral-latin-400-normal.woff"), font("spectral-latin-500-normal.woff"), font("spectral-latin-400-italic.woff")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f6f7f4", fontFamily: "Spectral", color: "#1c2433" }}>
        <div style={{ width: 22, height: "100%", background: "#9b2c3c" }} />
        <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "0 72px", gap: 64 }}>
          <svg width="300" height="300" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" fill="#ffffff" stroke="#9b2c3c" strokeWidth="2.5" />
            <rect x="25" y="25" width="50" height="50" fill="none" stroke="#23476b" strokeWidth="3.2" />
            <rect x="25" y="25" width="50" height="50" fill="none" stroke="#23476b" strokeWidth="3.2" transform="rotate(45 50 50)" />
            <circle cx="50" cy="50" r="9" fill="#9b2c3c" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 84, fontWeight: 500, lineHeight: 1.02, letterSpacing: -1 }}>The Toronto Family</div>
            <div style={{ fontSize: 38, fontStyle: "italic", color: "#4a5263", marginTop: 18, lineHeight: 1.25 }}>Raymond &amp; Rose Marie Toronto&apos;s family tree, stories and memories</div>
            <div style={{ display: "flex", marginTop: 34, fontSize: 27, color: "#23476b" }}>From Marsico Nuovo, Sicily and Damascus to America</div>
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
