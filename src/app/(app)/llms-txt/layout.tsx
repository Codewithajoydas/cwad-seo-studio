import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "llms.txt Generator",
  "Create an llms.txt file with a concise guide to your website for AI crawlers.",
  "/llms-txt",
);

export default function LlmsTxtLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
