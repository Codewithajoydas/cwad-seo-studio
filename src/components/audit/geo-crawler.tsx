"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  Globe,
  Loader2,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateNextMetadata, generateHtmlTags } from "@/lib/seo-codegen";
import type { PageGeoAudit, SiteCrawlReport } from "@/types/geo-audit";

export function GeoCrawler() {
  const searchParams = useSearchParams();
  const initialUrl = searchParams.get("url") || "";

  const [urlInput, setUrlInput] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<SiteCrawlReport | null>(null);
  const [selected, setSelected] = useState<PageGeoAudit | null>(null);
  const [copied, setCopied] = useState<"next" | "html" | null>(null);

  // Fix form state
  const [fixTitle, setFixTitle] = useState("");
  const [fixDesc, setFixDesc] = useState("");
  const [fixOgImage, setFixOgImage] = useState("");
  const [fixSiteName, setFixSiteName] = useState("");
  const [fixHandle, setFixHandle] = useState("@codewithajoydas");

  const selectPage = useCallback((page: PageGeoAudit, origin?: string) => {
    setSelected(page);
    setFixTitle(page.extractedMeta.ogTitle || page.extractedMeta.title || "");
    setFixDesc(
      page.extractedMeta.ogDescription || page.extractedMeta.description || ""
    );
    setFixOgImage(page.extractedMeta.ogImage || "");
    try {
      setFixSiteName(new URL(origin || page.url).hostname);
    } catch {
      setFixSiteName("");
    }
  }, []);

  const runCrawl = useCallback(
    async (target: string) => {
      const cleaned = target.trim();
      if (!cleaned) return;
      const normalized = cleaned.startsWith("http")
        ? cleaned
        : `https://${cleaned}`;

      setLoading(true);
      setError("");
      setReport(null);
      setSelected(null);

      try {
        const res = await fetch("/api/crawl-geo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: normalized, maxPages: 300 }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Crawl failed.");
          return;
        }
        setReport(json);
        if (json.pages?.length > 0) {
          selectPage(json.pages[0], json.origin);
        }
      } catch {
        setError("Network error while crawling website.");
      } finally {
        setLoading(false);
      }
    },
    [selectPage]
  );

  useEffect(() => {
    if (initialUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUrlInput(initialUrl);
      runCrawl(initialUrl);
    }
  }, [initialUrl, runCrawl]);

  const editablePayload = {
    url: selected?.url || urlInput,
    title: fixTitle,
    description: fixDesc,
    ogImage: fixOgImage,
    siteName: fixSiteName,
    handle: fixHandle,
  };

  const handleCopy = (type: "next" | "html") => {
    const code =
      type === "next"
        ? generateNextMetadata(editablePayload)
        : generateHtmlTags(editablePayload);
    navigator.clipboard.writeText(code);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header + Input */}
      <div className="space-y-4 border-b pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Full-Site SEO & GEO Crawler
          </h1>
          <p className="text-muted-foreground text-sm">
            Powered by <code className="text-xs">@webnator/seo-geo-audit</code>.
            Scans sitemap, robots.txt, llms.txt, and internal pages.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCrawl(urlInput);
          }}
          className="flex max-w-2xl gap-2"
        >
          <div className="relative flex-1">
            <Globe className="text-muted-foreground absolute top-2.5 left-3 h-4 w-4" />
            <Input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://codewithajoydas.in"
              className="pl-9 font-mono text-sm"
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Auditing...
              </>
            ) : (
              <>
                Crawl Site
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {error && (
          <p className="text-destructive flex items-center gap-1.5 text-sm">
            <AlertCircle className="h-4 w-4" /> {error}
          </p>
        )}
      </div>

      {/* Summary & Site Files */}
      {report && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Card className="p-4">
            <p className="text-muted-foreground text-xs">Average Score</p>
            <p className="mt-1 text-2xl font-semibold">
              {report.averageScore}%
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-muted-foreground text-xs">Pages Audited</p>
            <p className="mt-1 text-2xl font-semibold">
              {report.auditedCount}
              <span className="text-muted-foreground text-sm font-normal">
                {" "}
                / {report.totalDiscovered}
              </span>
            </p>
          </Card>
          <Card className="space-y-1.5 p-4 sm:col-span-2">
            <p className="text-muted-foreground text-xs">Site-Level Files</p>
            <div className="flex flex-wrap gap-2 pt-0.5">
              <Badge
                variant={report.siteFiles.hasRobots ? "secondary" : "destructive"}
              >
                robots.txt {report.siteFiles.hasRobots ? "Found" : "Missing"}
              </Badge>
              <Badge
                variant={
                  report.siteFiles.hasSitemap ? "secondary" : "destructive"
                }
              >
                sitemap.xml {report.siteFiles.hasSitemap ? "Found" : "Missing"}
              </Badge>
              <Badge
                variant={report.siteFiles.hasLlmsTxt ? "secondary" : "outline"}
              >
                llms.txt {report.siteFiles.hasLlmsTxt ? "Found" : "Missing"}
              </Badge>
            </div>
          </Card>
        </div>
      )}

      {/* Results Split View */}
      {report && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Page List */}
          <div className="space-y-2 lg:col-span-4">
            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
              Pages (lowest score first)
            </p>
            <div className="divide-y overflow-hidden rounded-lg border">
              {report.pages.map((page) => {
                const isSelected = selected?.url === page.url;
                const variant =
                  page.score >= 80
                    ? "secondary"
                    : page.score >= 50
                      ? "outline"
                      : "destructive";

                return (
                  <button
                    key={page.url}
                    type="button"
                    onClick={() => selectPage(page, report.origin)}
                    className={`flex w-full items-center justify-between gap-2 p-3 text-left text-sm transition-colors ${
                      isSelected ? "bg-muted" : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-medium">
                        {page.path}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {page.extractedMeta.title || "Missing title"}
                      </p>
                    </div>
                    <Badge variant={variant} className="shrink-0">
                      {page.score}%
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Checks + Fix Generator */}
          {selected && (
            <div className="space-y-5 lg:col-span-8">
              <Card className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-mono text-sm font-semibold">
                      {selected.path}
                    </h2>
                    <p className="text-muted-foreground truncate text-xs">
                      {selected.url}
                    </p>
                  </div>
                  <Badge variant="outline">HTTP {selected.status}</Badge>
                </div>

                <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {selected.checks.map((check, i) => (
                    <div
                      key={check.id || i}
                      className="flex items-start gap-2 rounded-md border p-2.5 text-xs"
                    >
                      {check.status === "pass" ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      ) : check.status === "warn" ? (
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                      ) : (
                        <XCircle className="text-destructive mt-0.5 h-3.5 w-3.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium">
                          {check.title || check.id}
                        </p>
                        {(check.message || check.recommendation) && (
                          <p className="text-muted-foreground mt-0.5">
                            {check.recommendation || check.message}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Fix & Export Card */}
              <Card className="space-y-4 p-5">
                <h3 className="text-sm font-semibold">
                  Fix Missing Metadata & Export Code
                </h3>

                <div className="space-y-1.5">
                  <Label className="text-xs">Title</Label>
                  <Input
                    value={fixTitle}
                    onChange={(e) => setFixTitle(e.target.value)}
                    placeholder="Enter page title"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    rows={2}
                    value={fixDesc}
                    onChange={(e) => setFixDesc(e.target.value)}
                    placeholder="Enter meta description"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs">OG Image URL</Label>
                    <Input
                      value={fixOgImage}
                      onChange={(e) => setFixOgImage(e.target.value)}
                      placeholder="https://domain.com/og-image.png"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Handle</Label>
                    <Input
                      value={fixHandle}
                      onChange={(e) => setFixHandle(e.target.value)}
                    />
                  </div>
                </div>

                <Tabs defaultValue="next">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <TabsList>
                      <TabsTrigger value="next">Next.js Metadata</TabsTrigger>
                      <TabsTrigger value="html">HTML Tags</TabsTrigger>
                    </TabsList>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopy("next")}
                      >
                        {copied === "next" ? (
                          <Check className="mr-1.5 h-3.5 w-3.5" />
                        ) : (
                          <Copy className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        Copy Next.js
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopy("html")}
                      >
                        {copied === "html" ? (
                          <Check className="mr-1.5 h-3.5 w-3.5" />
                        ) : (
                          <Copy className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        Copy HTML
                      </Button>
                    </div>
                  </div>
                  <TabsContent value="next">
                    <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                      <code>{generateNextMetadata(editablePayload)}</code>
                    </pre>
                  </TabsContent>
                  <TabsContent value="html">
                    <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                      <code>{generateHtmlTags(editablePayload)}</code>
                    </pre>
                  </TabsContent>
                </Tabs>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}