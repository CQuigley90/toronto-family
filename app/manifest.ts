import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Toronto Family",
    short_name: "Toronto",
    description: "Raymond and Rose Marie Toronto's family tree, stories and the journeys that brought the family to America.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f4",
    theme_color: "#9b2c3c",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
