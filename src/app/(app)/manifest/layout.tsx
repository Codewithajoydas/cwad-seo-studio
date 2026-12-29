import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "Web App Manifest Generator",
  "Build a web app manifest with application name, icons, colors, and display settings.",
  "/manifest",
);

export default function ManifestLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
