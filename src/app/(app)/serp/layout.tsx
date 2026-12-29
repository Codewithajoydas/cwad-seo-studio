import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "Google Search Snippet Preview",
  "Preview how a page title and description may appear in Google search results.",
  "/serp",
);

export default function SerpLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
