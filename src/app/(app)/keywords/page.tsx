"use client";

import { useState, useMemo } from "react";
import {
    Hash,
    Copy,
    Check,
    RotateCcw,
    Link2,
    CheckCircle2,
    AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const STOP_WORDS = new Set([
    "a",
    "an",
    "the",
    "and",
    "or",
    "but",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "by",
    "from",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "shall",
    "should",
    "can",
    "could",
    "may",
    "might",
    "that",
    "this",
    "these",
    "those",
    "it",
    "its",
    "as",
    "into",
    "about",
    "how",
    "what",
    "your",
    "you",
]);

function toSlug(
    input: string,
    options: {
        separator: "-" | "_";
        stripStopWords: boolean;
        maxLength: number;
    },
) {
    let words = input
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    if (options.stripStopWords) {
        words = words.filter((w) => !STOP_WORDS.has(w));
    }

    let slug = words.join(options.separator);
    if (options.maxLength > 0 && slug.length > options.maxLength) {
        slug = slug.slice(0, options.maxLength);
        slug = slug.replace(new RegExp(`[${options.separator}]+$`), "");
    }
    return slug;
}

export default function KeywordsAndSlugPage() {
    const [baseUrl, setBaseUrl] = useState(
        "https://codewithajoydas.in/articles",
    );
    const [title, setTitle] = useState(
        "How to Build a Fast Next.js App Router SEO Studio in 2027",
    );
    const [focusKeyword, setFocusKeyword] = useState("next.js");
    const [body, setBody] = useState(
        "Building a technical SEO dashboard with Next.js App Router and TypeScript lets you audit metadata, generate Open Graph images, and test structured data locally. With Next.js, you can also ship dynamic sitemaps, robots.txt, and IndexNow API routes in minutes without relying on heavy third-party SaaS tools.",
    );

    // Slug options
    const [separator, setSeparator] = useState<"-" | "_">("-");
    const [stripStopWords, setStripStopWords] = useState(true);
    const [maxLength, setMaxLength] = useState(60);
    const [copied, setCopied] = useState<"slug" | "url" | null>(null);

    const slug = useMemo(
        () => toSlug(title, { separator, stripStopWords, maxLength }),
        [title, separator, stripStopWords, maxLength],
    );

    const fullUrl = useMemo(() => {
        const cleanBase = baseUrl.trim().replace(/\/+$/, "");
        return slug ? `${cleanBase}/${slug}` : cleanBase;
    }, [baseUrl, slug]);

    // Content & Keyword Density Analysis
    const stats = useMemo(() => {
        const trimmed = body.trim();
        const charCount = trimmed.length;
        const rawWords = trimmed
            .toLowerCase()
            .replace(/[^a-z0-9.\s-]/g, " ")
            .split(/\s+/)
            .filter(Boolean);
        const wordCount = rawWords.length;
        const sentences = trimmed
            ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
            : 0;
        const readingTimeMin = Math.max(1, Math.ceil(wordCount / 200));

        // Single-word frequency (excluding stop words)
        const singleCounts = new Map<string, number>();
        for (const w of rawWords) {
            const clean = w.replace(/^[.-]+|[.-]+$/g, "");
            if (clean.length < 3 || STOP_WORDS.has(clean)) continue;
            singleCounts.set(clean, (singleCounts.get(clean) || 0) + 1);
        }
        const topSingles = Array.from(singleCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([word, count]) => ({
                word,
                count,
                density:
                    wordCount > 0
                        ? ((count / wordCount) * 100).toFixed(1)
                        : "0.0",
            }));

        // Focus keyword checks
        const kw = focusKeyword.trim().toLowerCase();
        const kwInTitle = kw ? title.toLowerCase().includes(kw) : false;
        const kwSlug = kw
            ? toSlug(kw, { separator, stripStopWords: false, maxLength: 0 })
            : "";
        const kwInSlug = kwSlug ? slug.includes(kwSlug) : false;
        const kwCountInBody = kw
            ? rawWords.filter((w) => w.includes(kw)).length
            : 0;
        const kwDensity =
            wordCount > 0 && kw
                ? ((kwCountInBody / wordCount) * 100).toFixed(1)
                : "0.0";

        return {
            charCount,
            wordCount,
            sentences,
            readingTimeMin,
            topSingles,
            kwInTitle,
            kwInSlug,
            kwCountInBody,
            kwDensity,
        };
    }, [body, focusKeyword, title, slug, separator]);

    const handleCopy = (type: "slug" | "url") => {
        navigator.clipboard.writeText(type === "slug" ? slug : fullUrl);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const resetAll = () => {
        setBaseUrl("https://codewithajoydas.in/articles");
        setTitle("How to Build a Fast Next.js App Router SEO Studio in 2027");
        setFocusKeyword("next.js");
        setBody(
            "Building a technical SEO dashboard with Next.js App Router and TypeScript lets you audit metadata, generate Open Graph images, and test structured data locally. With Next.js, you can also ship dynamic sitemaps, robots.txt, and IndexNow API routes in minutes without relying on heavy third-party SaaS tools.",
        );
        setSeparator("-");
        setStripStopWords(true);
        setMaxLength(60);
    };

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
                <div className="space-y-1">
                    <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                        <Hash className="h-6 w-6" />
                        Keyword & Slug Tool
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Create clean SEO-friendly URL slugs and check keyword
                        density, placement, and reading metrics in real time.
                    </p>
                </div>
                <Button variant="ghost" size="sm" onClick={resetAll}>
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                    Reset
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Slug Generator & Content Input */}
                <div className="space-y-4 lg:col-span-6">
                    <Card className="space-y-4 p-4">
                        <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                            <Link2 className="h-3.5 w-3.5" />
                            URL Slug Generator
                        </h2>

                        <div className="space-y-1.5">
                            <Label className="text-xs">
                                Article / Page Title
                            </Label>
                            <Input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter your headline..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs">Base URL</Label>
                                <Input
                                    value={baseUrl}
                                    onChange={(e) => setBaseUrl(e.target.value)}
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs">Focus Keyword</Label>
                                <Input
                                    value={focusKeyword}
                                    onChange={(e) =>
                                        setFocusKeyword(e.target.value)
                                    }
                                    placeholder="e.g. next.js"
                                    className="h-8 text-xs"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 border-t pt-3">
                            <div className="space-y-1">
                                <Label className="text-[11px]">Separator</Label>
                                <select
                                    value={separator}
                                    onChange={(e) =>
                                        setSeparator(
                                            e.target.value as "-" | "_",
                                        )
                                    }
                                    className="border-input bg-background h-8 w-full rounded-md border px-2 font-mono text-xs"
                                >
                                    <option value="-">Hyphen (-)</option>
                                    <option value="_">Underscore (_)</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[11px]">
                                    Max Length
                                </Label>
                                <Input
                                    type="number"
                                    min={20}
                                    max={120}
                                    value={maxLength}
                                    onChange={(e) =>
                                        setMaxLength(
                                            Number(e.target.value) || 60,
                                        )
                                    }
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                            <div className="flex flex-col justify-end gap-1.5">
                                <Label
                                    htmlFor="sw-stop"
                                    className="text-[11px]"
                                >
                                    Strip stop words
                                </Label>
                                <Switch
                                    id="sw-stop"
                                    checked={stripStopWords}
                                    onCheckedChange={setStripStopWords}
                                />
                            </div>
                        </div>

                        <div className="space-y-2 rounded-lg bg-zinc-950 p-3 text-xs text-zinc-200">
                            <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-mono text-emerald-400">
                                    {slug || "your-slug"}
                                </span>
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    className="h-6 px-2 text-[10px]"
                                    onClick={() => handleCopy("slug")}
                                >
                                    {copied === "slug" ? (
                                        <Check className="mr-1 h-3 w-3" />
                                    ) : (
                                        <Copy className="mr-1 h-3 w-3" />
                                    )}
                                    Slug
                                </Button>
                            </div>
                            <div className="flex items-center justify-between gap-2 border-t border-zinc-800 pt-2">
                                <span className="truncate font-mono text-[11px] text-zinc-400">
                                    {fullUrl}
                                </span>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-6 border-zinc-700 bg-transparent px-2 text-[10px] text-zinc-200 hover:bg-zinc-800"
                                    onClick={() => handleCopy("url")}
                                >
                                    {copied === "url" ? (
                                        <Check className="mr-1 h-3 w-3" />
                                    ) : (
                                        <Copy className="mr-1 h-3 w-3" />
                                    )}
                                    Full URL
                                </Button>
                            </div>
                        </div>
                    </Card>

                    <Card className="space-y-2 p-4">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs font-semibold tracking-wider uppercase">
                                Content / Draft Text
                            </Label>
                            <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                            >
                                {stats.wordCount} words · {stats.readingTimeMin}{" "}
                                min read
                            </Badge>
                        </div>
                        <Textarea
                            rows={8}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            placeholder="Paste your article draft or landing page copy to analyze keyword density..."
                            className="text-xs leading-relaxed"
                        />
                    </Card>
                </div>

                {/* Right: Metrics, Checklist & Density Table */}
                <div className="space-y-4 lg:col-span-6">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <Card className="p-3">
                            <p className="text-muted-foreground text-[11px]">
                                Words
                            </p>
                            <p className="font-mono text-xl font-semibold">
                                {stats.wordCount}
                            </p>
                        </Card>
                        <Card className="p-3">
                            <p className="text-muted-foreground text-[11px]">
                                Characters
                            </p>
                            <p className="font-mono text-xl font-semibold">
                                {stats.charCount}
                            </p>
                        </Card>
                        <Card className="p-3">
                            <p className="text-muted-foreground text-[11px]">
                                Sentences
                            </p>
                            <p className="font-mono text-xl font-semibold">
                                {stats.sentences}
                            </p>
                        </Card>
                        <Card className="p-3">
                            <p className="text-muted-foreground text-[11px]">
                                Slug Length
                            </p>
                            <p className="font-mono text-xl font-semibold">
                                {slug.length}
                            </p>
                        </Card>
                    </div>

                    <Card className="space-y-2.5 p-4 text-xs">
                        <h2 className="text-xs font-semibold tracking-wider uppercase">
                            Focus Keyword Placement ({focusKeyword || "none"})
                        </h2>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <div className="flex items-center gap-1.5 rounded-md border p-2">
                                {stats.kwInTitle ? (
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                ) : (
                                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                                )}
                                <span>In Title</span>
                            </div>
                            <div className="flex items-center gap-1.5 rounded-md border p-2">
                                {stats.kwInSlug ? (
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                ) : (
                                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                                )}
                                <span>In URL Slug</span>
                            </div>
                            <div className="flex items-center gap-1.5 rounded-md border p-2">
                                <Badge
                                    variant="secondary"
                                    className="font-mono text-[10px]"
                                >
                                    {stats.kwCountInBody}× ({stats.kwDensity}%)
                                </Badge>
                                <span>In Body</span>
                            </div>
                        </div>
                    </Card>

                    <Tabs defaultValue="density">
                        <TabsList>
                            <TabsTrigger value="density" className="text-xs">
                                Top Keywords
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="density" className="pt-2">
                            <Card className="overflow-hidden">
                                <div className="divide-y">
                                    <div className="bg-muted/50 text-muted-foreground grid grid-cols-12 px-4 py-2 text-[11px] font-medium">
                                        <span className="col-span-6">
                                            Keyword
                                        </span>
                                        <span className="col-span-3 text-right">
                                            Count
                                        </span>
                                        <span className="col-span-3 text-right">
                                            Density
                                        </span>
                                    </div>
                                    {stats.topSingles.length === 0 ? (
                                        <p className="text-muted-foreground p-6 text-center text-xs">
                                            Paste some content to calculate
                                            keyword density.
                                        </p>
                                    ) : (
                                        stats.topSingles.map((item) => (
                                            <div
                                                key={item.word}
                                                className="grid grid-cols-12 items-center px-4 py-2.5 text-xs"
                                            >
                                                <span className="col-span-6 truncate font-mono">
                                                    {item.word}
                                                </span>
                                                <span className="col-span-3 text-right font-mono">
                                                    {item.count}
                                                </span>
                                                <span className="col-span-3 text-right font-mono">
                                                    {item.density}%
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
