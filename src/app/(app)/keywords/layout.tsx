import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "Keyword and URL Slug Tool",
  "Format keywords and create clean, readable URL slugs for your website.",
  "/keywords",
);

export default function KeywordsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
