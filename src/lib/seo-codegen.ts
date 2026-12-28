export interface EditableSeo {
  url: string;
  title: string;
  description: string;
  ogImage: string;
  siteName: string;
  handle: string;
}

const escapeDoubleQuotes = (str: string) =>
  str.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ");

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function generateNextMetadata(seo: EditableSeo): string {
  const title = escapeDoubleQuotes(seo.title.trim());
  const description = escapeDoubleQuotes(seo.description.trim());
  const siteName = escapeDoubleQuotes(seo.siteName.trim());
  const handle = escapeDoubleQuotes(seo.handle.trim());
  const url = escapeDoubleQuotes(seo.url.trim());
  const ogImage = escapeDoubleQuotes(seo.ogImage.trim() || "/og-image.png");

  return `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "${title}",
  description: "${description}",
  alternates: {
    canonical: "${url}",
  },
  openGraph: {
    title: "${title}",
    description: "${description}",
    url: "${url}",
    siteName: "${siteName}",
    images: [
      {
        url: "${ogImage}",
        width: 1200,
        height: 630,
        alt: "${title}",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "${title}",
    description: "${description}",
    ${handle ? `creator: "${handle}",\n    ` : ""}images: ["${ogImage}"],
  },
};`;
}

export function generateHtmlTags(seo: EditableSeo): string {
  const title = escapeHtml(seo.title.trim());
  const description = escapeHtml(seo.description.trim());
  const siteName = escapeHtml(seo.siteName.trim());
  const handle = escapeHtml(seo.handle.trim());
  const url = escapeHtml(seo.url.trim());
  const ogImage = escapeHtml(seo.ogImage.trim() || "/og-image.png");

  const lines = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:site_name" content="${siteName}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
  ];

  if (handle) {
    lines.push(`<meta name="twitter:creator" content="${handle}" />`);
  }

  return lines.join("\n");
}
