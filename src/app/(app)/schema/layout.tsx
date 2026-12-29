import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "JSON-LD Structured Data Generator",
  "Build structured data in JSON-LD format for websites, people, articles, and FAQs.",
  "/schema",
);

export default function SchemaLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
