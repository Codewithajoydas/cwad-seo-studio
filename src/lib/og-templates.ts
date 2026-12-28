import { OgData } from "@/types/og";

export function generateNextMetadataCode(data: OgData): string {
  return `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "${data.title.replace(/"/g, '\\"')}",
  description: "${data.description.replace(/"/g, '\\"')}",
  openGraph: {
    title: "${data.title.replace(/"/g, '\\"')}",
    description: "${data.description.replace(/"/g, '\\"')}",
    url: "${data.url}",
    siteName: "${data.siteName}",
    images: [
      {
        url: "${data.image || "/opengraph-image.png"}",
        width: 1200,
        height: 630,
        alt: "${data.title.replace(/"/g, '\\"')}",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "${data.title.replace(/"/g, '\\"')}",
    description: "${data.description.replace(/"/g, '\\"')}",
    creator: "${data.handle}",
    images: ["${data.image || "/opengraph-image.png"}"],
  },
};`;
}
