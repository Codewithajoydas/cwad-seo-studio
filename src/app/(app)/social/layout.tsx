import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "Social Media Link Preview",
  "Preview how website links may appear on X, LinkedIn, WhatsApp, and Discord.",
  "/social",
);

export default function SocialLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
