import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "Sitemap and Robots.txt Generator",
  "Create sitemap and robots.txt configurations for a Next.js website.",
  "/sitemap-robots",
);

export default function SitemapRobotsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
