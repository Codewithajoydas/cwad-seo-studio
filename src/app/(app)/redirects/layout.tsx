import { createPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPageMetadata(
  "URL Redirect Rules Generator",
  "Create redirect rules for common web servers and Next.js applications.",
  "/redirects",
);

export default function RedirectsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
