import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "IndexNow URL Submission",
  "Prepare and submit website URLs to IndexNow-supported search engines.",
  "/indexing",
);

export default function IndexingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
