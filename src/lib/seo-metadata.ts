import type { Metadata } from "next";

export const SITE_URL = "https://cwad-seo-studio.codewithajoydas.in";
const SITE_NAME = "CWAD SEO Studio";
const SOCIAL_IMAGE = "/icon-512.png";

export function createPageMetadata(
  title: string,
  description: string,
  pathname: string,
): Metadata {
  const url = new URL(pathname, SITE_URL).toString();

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: SOCIAL_IMAGE, width: 512, height: 512, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [SOCIAL_IMAGE],
    },
    robots: { index: true, follow: true },
  };
}
