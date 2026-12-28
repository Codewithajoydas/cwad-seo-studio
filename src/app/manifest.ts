import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CWAD SEO Studio",
    short_name: "SEO Studio",
    description:
      "Audit live pages, preview Google and social link cards, generate OG assets, and export Next.js SEO code.",
    start_url: "/",
    display: "standalone",
    background_color: "#0A0A0A",
    theme_color: "#0A0A0A",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Full-Site Crawler",
        short_name: "Audit",
        url: "/audit",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "SERP Simulator",
        short_name: "SERP",
        url: "/serp",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "OG Image Studio",
        short_name: "OG Studio",
        url: "/og-studio",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
