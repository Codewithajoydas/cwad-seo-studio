import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "SEO Meta Tag Generator",
  "Generate HTML and Next.js metadata for search results, canonical URLs, and social previews.",
  "/meta-tags",
);

export default function MetaTagsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
