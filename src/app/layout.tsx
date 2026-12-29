import type { Metadata, Viewport } from "next";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/sidebar";
import { PwaRegister } from "@/components/pwa-register";
import { SITE_URL } from "@/lib/seo-metadata";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CWAD SEO Studio | Free SEO Tools",
    template: "%s | CWAD SEO Studio",
  },
  description:
    "Audit live pages, preview Google and social link cards, generate OG assets, and export Next.js SEO code.",
  applicationName: "CWAD SEO Studio",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "CWAD SEO Studio",
    title: "CWAD SEO Studio | Free SEO Tools",
    description:
      "Audit live pages, preview Google and social link cards, generate OG assets, and export Next.js SEO code.",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "CWAD SEO Studio",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "CWAD SEO Studio | Free SEO Tools",
    description:
      "Audit live pages, preview Google and social link cards, generate OG assets, and export Next.js SEO code.",
    images: ["/icon-512.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  appleWebApp: {
    capable: true,
    title: "SEO Studio",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  name: "CodeWithAjoyDas",
                  url: "https://codewithajoydas.in/",
                  logo: `${SITE_URL}/icon-512.png`,
                },
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  name: "CWAD SEO Studio",
                  url: SITE_URL,
                  inLanguage: "en",
                  publisher: { "@id": `${SITE_URL}/#organization` },
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
        <PwaRegister />
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
              <SidebarTrigger className="-ml-1" />
              <span className="text-muted-foreground text-sm font-medium">
                CWAD SEO &amp; OG Studio
              </span>
            </header>
            <main className="flex-1 p-6">{children}</main>
          </SidebarInset>
        </SidebarProvider>
      </body>
    </html>
  );
}