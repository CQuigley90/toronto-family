import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
        <rect width="512" height="512" fill="#9b2c3c" />
        <circle cx="256" cy="256" r="170" fill="#f6f7f4" />
        <rect x="164" y="164" width="184" height="184" fill="none" stroke="#23476b" strokeWidth="16" />
        <rect x="164" y="164" width="184" height="184" fill="none" stroke="#23476b" strokeWidth="16" transform="rotate(45 256 256)" />
        <circle cx="256" cy="256" r="30" fill="#9b2c3c" />
      </svg>
    ),
    size,
  );
}
