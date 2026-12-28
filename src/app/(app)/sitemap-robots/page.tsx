"use client";

import { useState, useMemo } from "react";
import {
    Globe,
    Loader2,
    Plus,
    Trash2,
    Copy,
    Check,
    Download,
    AlertCircle,
    FileCode2,
    Bot,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ChangeFreq =
    "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

interface SitemapEntry {
    id: string;
    loc: string;
    lastmod: string;
    changefreq: ChangeFreq;
    priority: string;
}

const CHANGEFREQ_OPTIONS: ChangeFreq[] = [
    "always",
    "hourly",
    "daily",
    "weekly",
    "monthly",
    "yearly",
    "never",
];

const TODAY = new Date().toISOString().split("T")[0];

export default function SitemapRobotsPage() {
    const [siteUrl, setSiteUrl] = useState("https://codewithajoydas.in");
    const [fetching, setFetching] = useState(false);
    const [fetchError, setFetchError] = useState("");

    // Sitemap entries
    const [entries, setEntries] = useState<SitemapEntry[]>([
        {
            id: "home",
            loc: "https://codewithajoydas.in",
            lastmod: TODAY,
            changefreq: "weekly",
            priority: "1.0",
        },
        {
            id: "articles",
            loc: "https://codewithajoydas.in/articles",
            lastmod: TODAY,
            changefreq: "weekly",
            priority: "0.9",
        },
        {
            id: "skills",
            loc: "https://codewithajoydas.in/skills",
            lastmod: TODAY,
            changefreq: "monthly",
            priority: "0.8",
        },
    ]);

    // Robots.txt configuration
    const [allowPaths, setAllowPaths] = useState("/");
    const [disallowPaths, setDisallowPaths] = useState(
        "/api/\n/admin/\n/_next/",
    );
    const [crawlDelay, setCrawlDelay] = useState("");
    const [includeSitemapRef, setIncludeSitemapRef] = useState(true);
    const [blockAiBots, setBlockAiBots] = useState(false);
    const [customSitemapUrl, setCustomSitemapUrl] = useState("");

    const [copied, setCopied] = useState<string | null>(null);

    const origin = useMemo(() => {
        try {
            const cleaned = siteUrl.startsWith("http")
                ? siteUrl
                : `https://${siteUrl}`;
            return new URL(cleaned).origin;
        } catch {
            return "https://codewithajoydas.in";
        }
    }, [siteUrl]);

    const sitemapUrl = customSitemapUrl.trim() || `${origin}/sitemap.xml`;

    // Auto-fetch all routes using existing /api/crawl-geo route
    const handleFetchRoutes = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleaned = siteUrl.trim();
        if (!cleaned) return;
        const normalized = cleaned.startsWith("http")
            ? cleaned
            : `https://${cleaned}`;

        setFetching(true);
        setFetchError("");

        try {
            const res = await fetch("/api/crawl-geo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: normalized, maxPages: 300 }),
            });
            const json = await res.json();
            if (!res.ok) {
                setFetchError(json.error || "Failed to crawl routes.");
                return;
            }

            const pages: { url: string; path: string }[] = json.pages || [];
            if (pages.length === 0) {
                setFetchError("No pages discovered on that domain.");
                return;
            }

            const mapped: SitemapEntry[] = pages.map((p, idx) => {
                const isHome = p.path === "/" || p.url === json.origin;
                const depth = p.path.split("/").filter(Boolean).length;
                const priority = isHome ? "1.0" : depth === 1 ? "0.8" : "0.6";
                return {
                    id: `crawled-${idx}-${Date.now()}`,
                    loc: p.url,
                    lastmod: TODAY,
                    changefreq: isHome
                        ? "daily"
                        : depth === 1
                          ? "weekly"
                          : "monthly",
                    priority,
                };
            });

            setEntries(mapped);
        } catch {
            setFetchError("Network error while fetching routes.");
        } finally {
            setFetching(false);
        }
    };

    // Manual sitemap entry actions
    const addEntry = () => {
        setEntries((prev) => [
            ...prev,
            {
                id: `manual-${Date.now()}`,
                loc: `${origin}/`,
                lastmod: TODAY,
                changefreq: "monthly",
                priority: "0.7",
            },
        ]);
    };

    const removeEntry = (id: string) => {
        setEntries((prev) => prev.filter((e) => e.id !== id));
    };

    const updateEntry = (
        id: string,
        field: keyof SitemapEntry,
        value: string,
    ) => {
        setEntries((prev) =>
            prev.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
        );
    };

    // Generated sitemap.xml
    const sitemapXml = useMemo(() => {
        const valid = entries.filter((e) => e.loc.trim());
        const urlNodes = valid
            .map(
                (e) => `  <url>
    <loc>${e.loc.trim()}</loc>
    <lastmod>${e.lastmod || TODAY}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority || "0.7"}</priority>
  </url>`,
            )
            .join("\n");

        return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>`;
    }, [entries]);

    // Generated robots.txt
    const robotsTxt = useMemo(() => {
        const lines: string[] = ["User-agent: *"];

        allowPaths
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((p) => lines.push(`Allow: ${p}`));

        disallowPaths
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((p) => lines.push(`Disallow: ${p}`));

        if (crawlDelay.trim()) {
            lines.push(`Crawl-delay: ${crawlDelay.trim()}`);
        }

        if (blockAiBots) {
            lines.push("");
            for (const bot of [
                "GPTBot",
                "ClaudeBot",
                "CCBot",
                "Google-Extended",
            ]) {
                lines.push(`User-agent: ${bot}`);
                lines.push("Disallow: /");
                lines.push("");
            }
        }

        if (includeSitemapRef) {
            lines.push("");
            lines.push(`Sitemap: ${sitemapUrl}`);
        }

        return lines.join("\n").trim() + "\n";
    }, [
        allowPaths,
        disallowPaths,
        crawlDelay,
        blockAiBots,
        includeSitemapRef,
        sitemapUrl,
    ]);

    // Next.js App Router sitemap.ts
    const nextSitemapTs = useMemo(() => {
        const items = entries
            .filter((e) => e.loc.trim())
            .map(
                (e) => `  {
    url: "${e.loc.trim()}",
    lastModified: new Date("${e.lastmod || TODAY}"),
    changeFrequency: "${e.changefreq}",
    priority: ${Number(e.priority) || 0.7},
  }`,
            )
            .join(",\n");

        return `// src/app/sitemap.ts
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
${items}
  ];
}`;
    }, [entries]);

    // Next.js App Router robots.ts
    const nextRobotsTs = useMemo(() => {
        const allow = allowPaths
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
        const disallow = disallowPaths
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);

        const rules: Record<string, unknown>[] = [
            {
                userAgent: "*",
                allow: allow.length === 1 ? allow[0] : allow,
                disallow: disallow.length === 1 ? disallow[0] : disallow,
            },
        ];

        if (blockAiBots) {
            rules.push({
                userAgent: ["GPTBot", "ClaudeBot", "CCBot", "Google-Extended"],
                disallow: "/",
            });
        }

        return `// src/app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ${JSON.stringify(rules, null, 4)},${
        includeSitemapRef ? `\n    sitemap: "${sitemapUrl}",` : ""
    }
  };
}`;
    }, [allowPaths, disallowPaths, blockAiBots, includeSitemapRef, sitemapUrl]);

    const handleCopy = (key: string, content: string) => {
        navigator.clipboard.writeText(content);
        setCopied(key);
        setTimeout(() => setCopied(null), 2000);
    };

    const handleDownload = (
        filename: string,
        content: string,
        type: string,
    ) => {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header + Auto-Fetch Routes Bar */}
            <div className="space-y-4 border-b pb-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div className="space-y-1">
                        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                            <FileCode2 className="h-6 w-6" />
                            Sitemap & Robots.txt Generator
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            Auto-discover all routes from a live site or add
                            URLs manually. Export XML, TXT, or Next.js App
                            Router <code className="text-xs">sitemap.ts</code> /{" "}
                            <code className="text-xs">robots.ts</code>.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                handleDownload(
                                    "sitemap.xml",
                                    sitemapXml,
                                    "application/xml",
                                )
                            }
                        >
                            <Download className="mr-1.5 h-3.5 w-3.5" />
                            sitemap.xml
                        </Button>
                        <Button
                            size="sm"
                            onClick={() =>
                                handleDownload(
                                    "robots.txt",
                                    robotsTxt,
                                    "text/plain",
                                )
                            }
                        >
                            <Download className="mr-1.5 h-3.5 w-3.5" />
                            robots.txt
                        </Button>
                    </div>
                </div>

                <form
                    onSubmit={handleFetchRoutes}
                    className="flex max-w-2xl gap-2"
                >
                    <div className="relative flex-1">
                        <Globe className="text-muted-foreground absolute top-2.5 left-3 h-4 w-4" />
                        <Input
                            value={siteUrl}
                            onChange={(e) => setSiteUrl(e.target.value)}
                            placeholder="https://codewithajoydas.in"
                            className="pl-9 font-mono text-sm"
                        />
                    </div>
                    <Button type="submit" disabled={fetching}>
                        {fetching ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Crawling...
                            </>
                        ) : (
                            "Fetch All Routes"
                        )}
                    </Button>
                </form>

                {fetchError && (
                    <p className="text-destructive flex items-center gap-1.5 text-xs">
                        <AlertCircle className="h-3.5 w-3.5" /> {fetchError}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Editors */}
                <div className="space-y-4 lg:col-span-6">
                    <Tabs defaultValue="sitemap" className="space-y-4">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="sitemap" className="text-xs">
                                Sitemap URLs ({entries.length})
                            </TabsTrigger>
                            <TabsTrigger value="robots" className="text-xs">
                                Robots.txt Rules
                            </TabsTrigger>
                        </TabsList>

                        {/* Sitemap Manual/Fetched URLs */}
                        <TabsContent value="sitemap" className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground text-xs font-medium uppercase">
                                    Route List
                                </span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-7 px-2.5 text-xs"
                                    onClick={addEntry}
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Add URL
                                </Button>
                            </div>

                            <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                                {entries.map((entry) => (
                                    <Card
                                        key={entry.id}
                                        className="space-y-2 p-3"
                                    >
                                        <div className="flex items-center gap-2">
                                            <Input
                                                value={entry.loc}
                                                onChange={(e) =>
                                                    updateEntry(
                                                        entry.id,
                                                        "loc",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="https://domain.com/path"
                                                className="h-8 font-mono text-xs"
                                            />
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="ghost"
                                                className="h-8 w-8 shrink-0"
                                                onClick={() =>
                                                    removeEntry(entry.id)
                                                }
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            <Input
                                                type="date"
                                                value={entry.lastmod}
                                                onChange={(e) =>
                                                    updateEntry(
                                                        entry.id,
                                                        "lastmod",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-7 text-[11px]"
                                            />
                                            <select
                                                value={entry.changefreq}
                                                onChange={(e) =>
                                                    updateEntry(
                                                        entry.id,
                                                        "changefreq",
                                                        e.target
                                                            .value as ChangeFreq,
                                                    )
                                                }
                                                className="border-input bg-background h-7 rounded-md border px-2 text-[11px]"
                                            >
                                                {CHANGEFREQ_OPTIONS.map(
                                                    (freq) => (
                                                        <option
                                                            key={freq}
                                                            value={freq}
                                                        >
                                                            {freq}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                            <Input
                                                value={entry.priority}
                                                onChange={(e) =>
                                                    updateEntry(
                                                        entry.id,
                                                        "priority",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="0.8"
                                                className="h-7 font-mono text-[11px]"
                                            />
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </TabsContent>

                        {/* Robots.txt Controls */}
                        <TabsContent value="robots">
                            <Card className="space-y-4 p-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs">
                                        Allow Paths (one per line)
                                    </Label>
                                    <Textarea
                                        rows={2}
                                        value={allowPaths}
                                        onChange={(e) =>
                                            setAllowPaths(e.target.value)
                                        }
                                        className="font-mono text-xs"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs">
                                        Disallow Paths (one per line)
                                    </Label>
                                    <Textarea
                                        rows={3}
                                        value={disallowPaths}
                                        onChange={(e) =>
                                            setDisallowPaths(e.target.value)
                                        }
                                        className="font-mono text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label className="text-xs">
                                            Crawl-delay (optional)
                                        </Label>
                                        <Input
                                            value={crawlDelay}
                                            onChange={(e) =>
                                                setCrawlDelay(e.target.value)
                                            }
                                            placeholder="e.g. 2"
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">
                                            Sitemap URL override
                                        </Label>
                                        <Input
                                            value={customSitemapUrl}
                                            onChange={(e) =>
                                                setCustomSitemapUrl(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder={`${origin}/sitemap.xml`}
                                            className="h-8 font-mono text-xs"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2.5 border-t pt-3 text-xs">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="sw-sm-ref">
                                            Include Sitemap directive
                                        </Label>
                                        <Switch
                                            id="sw-sm-ref"
                                            checked={includeSitemapRef}
                                            onCheckedChange={
                                                setIncludeSitemapRef
                                            }
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label
                                            htmlFor="sw-ai-bots"
                                            className="flex items-center gap-1.5"
                                        >
                                            <Bot className="h-3.5 w-3.5" />
                                            Block AI Scrapers (GPTBot,
                                            ClaudeBot, CCBot)
                                        </Label>
                                        <Switch
                                            id="sw-ai-bots"
                                            checked={blockAiBots}
                                            onCheckedChange={setBlockAiBots}
                                        />
                                    </div>
                                </div>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Right: Sticky Code Output */}
                <div className="lg:col-span-6">
                    <div className="sticky top-6 space-y-3">
                        <Tabs defaultValue="xml">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <TabsList>
                                    <TabsTrigger
                                        value="xml"
                                        className="text-xs"
                                    >
                                        sitemap.xml
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="robots"
                                        className="text-xs"
                                    >
                                        robots.txt
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="next-sm"
                                        className="text-xs"
                                    >
                                        sitemap.ts
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="next-rb"
                                        className="text-xs"
                                    >
                                        robots.ts
                                    </TabsTrigger>
                                </TabsList>
                                <Badge
                                    variant="secondary"
                                    className="font-mono text-[10px]"
                                >
                                    {entries.length} URLs
                                </Badge>
                            </div>

                            <TabsContent value="xml" className="space-y-2 pt-2">
                                <div className="flex justify-end">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleCopy("xml", sitemapXml)
                                        }
                                    >
                                        {copied === "xml" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy XML
                                    </Button>
                                </div>
                                <pre className="max-h-[68vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                    <code>{sitemapXml}</code>
                                </pre>
                            </TabsContent>

                            <TabsContent
                                value="robots"
                                className="space-y-2 pt-2"
                            >
                                <div className="flex justify-end">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleCopy("robots", robotsTxt)
                                        }
                                    >
                                        {copied === "robots" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy robots.txt
                                    </Button>
                                </div>
                                <pre className="max-h-[68vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                    <code>{robotsTxt}</code>
                                </pre>
                            </TabsContent>

                            <TabsContent
                                value="next-sm"
                                className="space-y-2 pt-2"
                            >
                                <div className="flex justify-end">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleCopy("next-sm", nextSitemapTs)
                                        }
                                    >
                                        {copied === "next-sm" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy sitemap.ts
                                    </Button>
                                </div>
                                <pre className="max-h-[68vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                    <code>{nextSitemapTs}</code>
                                </pre>
                            </TabsContent>

                            <TabsContent
                                value="next-rb"
                                className="space-y-2 pt-2"
                            >
                                <div className="flex justify-end">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleCopy("next-rb", nextRobotsTs)
                                        }
                                    >
                                        {copied === "next-rb" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy robots.ts
                                    </Button>
                                </div>
                                <pre className="max-h-[68vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                    <code>{nextRobotsTs}</code>
                                </pre>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}
