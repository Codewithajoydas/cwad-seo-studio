"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Braces,
  FileCode2,
  Globe,
  ImagePlus,
  ScanSearch,
  SearchCheck,
  Shapes,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const TOOLS = [
  {
    title: "Full-Site Crawler",
    desc: "Scan sitemap and internal links for missing titles, descriptions, canonicals, and alt text.",
    href: "/audit",
    icon: ScanSearch,
    tag: "Core",
  },
  {
    title: "SERP Simulator",
    desc: "Check desktop and mobile Google snippets with character and pixel truncation guides.",
    href: "/serp",
    icon: SearchCheck,
  },
  {
    title: "Social Previews",
    desc: "Preview link cards side-by-side on X, LinkedIn, WhatsApp, and Discord.",
    href: "/social",
    icon: Share2,
  },
  {
    title: "OG Image Studio",
    desc: "Design 1200×630 cards and export crisp PNGs or dynamic opengraph-image.tsx code.",
    href: "/og-studio",
    icon: ImagePlus,
  },
  {
    title: "Favicon & Icons",
    desc: "Generate 16px, 32px, 180px Apple Touch, and 512px PWA icons from text or SVG.",
    href: "/favicons",
    icon: Shapes,
  },
  {
    title: "JSON-LD Schema",
    desc: "Build valid Person, Article, FAQ, and WebSite structured data blocks.",
    href: "/schema",
    icon: Braces,
  },
  {
    title: "AI / llms.txt",
    desc: "Generate clean Markdown summaries and bot rules for AI search crawlers.",
    href: "/llms-txt",
    icon: Bot,
    tag: "New",
  },
  {
    title: "Sitemap & Robots",
    desc: "Create sitemap.ts and robots.ts configs ready for Next.js App Router.",
    href: "/sitemap-robots",
    icon: FileCode2,
  },
];

const QUICK_URLS = [
  "codewithajoydas.in",
  "cwad-qr.codewithajoydas.in",
];

export default function HomePage() {
  const router = useRouter();
  const [url, setUrl] = useState("");

  const handleStartAudit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = url.trim();
    if (!cleaned) {
      router.push("/audit");
      return;
    }
    const target = cleaned.startsWith("http") ? cleaned : `https://${cleaned}`;
    router.push(`/audit?url=${encodeURIComponent(target)}`);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 py-2">
      {/* Header + Immediate Action Bar */}
      <section className="space-y-5 border-b pb-8">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">
            SEO & Social Preview Studio
          </h1>
          <p className="text-muted-foreground max-w-xl text-sm">
            Audit live pages for missing meta tags, preview how links render
            across Google and social apps, and copy production-ready code.
          </p>
        </div>

        <form
          onSubmit={handleStartAudit}
          className="flex max-w-2xl flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Globe className="text-muted-foreground absolute top-2.5 left-3 h-4 w-4" />
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter domain or URL (e.g. codewithajoydas.in)"
              className="pl-9 font-mono text-sm"
            />
          </div>
          <Button type="submit" className="shrink-0">
            Run Audit
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Try:</span>
          {QUICK_URLS.map((domain) => (
            <button
              key={domain}
              type="button"
              onClick={() => setUrl(domain)}
              className="text-muted-foreground hover:text-foreground hover:bg-muted rounded border px-2 py-0.5 font-mono transition-colors"
            >
              {domain}
            </button>
          ))}
        </div>
      </section>

      {/* Hairline Tool Grid (no heavy drop shadows or colored icon blobs) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
            Tools
          </h2>
          <Link
            href="/export"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs transition-colors"
          >
            Code Export Center
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="bg-border grid grid-cols-1 gap-px overflow-hidden rounded-lg border sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="bg-background hover:bg-muted/40 group flex flex-col justify-between gap-4 p-4 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <tool.icon className="text-muted-foreground group-hover:text-foreground h-4 w-4 transition-colors" />
                  {tool.tag && (
                    <Badge
                      variant="secondary"
                      className="h-5 px-1.5 text-[10px] font-medium"
                    >
                      {tool.tag}
                    </Badge>
                  )}
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium">{tool.title}</h3>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {tool.desc}
                  </p>
                </div>
              </div>
              <span className="text-muted-foreground group-hover:text-foreground inline-flex items-center gap-1 text-xs font-medium transition-colors">
                Open
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Lightweight Status Strip */}
      <section className="flex flex-col justify-between gap-3 rounded-lg border px-4 py-3 text-xs sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-medium">Ready to export:</span>
          <span className="text-muted-foreground">Next.js Metadata</span>
          <span className="text-muted-foreground">HTML Head Tags</span>
          <span className="text-muted-foreground">JSON-LD</span>
          <span className="text-muted-foreground">sitemap.ts</span>
          <span className="text-muted-foreground">llms.txt</span>
        </div>
        <Link
          href="/og-studio"
          className="text-foreground inline-flex shrink-0 items-center gap-1 font-medium hover:underline"
        >
          Open OG Studio
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}