import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
        <rect width="512" height="512" fill="#1f5a43" />
        <circle cx="256" cy="256" r="178" fill="#f6f7f4" />
        <path d="M256.0 140.4A112.2 112.2 0 0 1 256.0 320.6A112.2 112.2 0 0 1 256.0 140.4Z" fill="none" stroke="#1f5a43" strokeWidth="15" strokeLinejoin="round" />
        <path d="M362.1 324.0A112.2 112.2 0 0 1 206.0 233.9A112.2 112.2 0 0 1 362.1 324.0Z" fill="none" stroke="#1f5a43" strokeWidth="15" strokeLinejoin="round" />
        <path d="M149.9 324.0A112.2 112.2 0 0 1 306.0 233.9A112.2 112.2 0 0 1 149.9 324.0Z" fill="none" stroke="#1f5a43" strokeWidth="15" strokeLinejoin="round" />
        <circle cx="256" cy="263" r="18" fill="#a8502a" />
      </svg>
    ),
    size,
  );
}
