import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "Open Graph Image Studio",
  "Design and export social sharing images sized for Open Graph previews.",
  "/og-studio",
);

export default function OgStudioLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
