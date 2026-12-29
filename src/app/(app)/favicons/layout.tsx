import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "Favicon and App Icon Generator",
  "Create favicon, Apple touch, and progressive web app icons from a logo or text.",
  "/favicons",
);

export default function FaviconsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
