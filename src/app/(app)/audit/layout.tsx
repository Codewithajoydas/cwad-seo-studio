import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "Full-Site SEO Audit",
  "Crawl your website to find missing titles, descriptions, canonical URLs, and image alt text.",
  "/audit",
);

export default function AuditLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
