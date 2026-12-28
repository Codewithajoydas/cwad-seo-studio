"use client";

import { useState, useMemo } from "react";
import {
    Tags,
    Copy,
    Check,
    RotateCcw,
    AlertTriangle,
    CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function MetaTagGeneratorPage() {
    // Core SEO
    const [title, setTitle] = useState(
        "Ajoy Das — Full-Stack Software Developer",
    );
    const [description, setDescription] = useState(
        "Full-stack web applications, developer tools, technical guides, and open-source utilities built with Next.js and TypeScript.",
    );
    const [keywords, setKeywords] = useState(
        "Next.js, TypeScript, React, full-stack developer, web development, CodeWithAjoyDas",
    );
    const [author, setAuthor] = useState("Ajoy Das");
    const [canonical, setCanonical] = useState("https://codewithajoydas.in");
    const [lang, setLang] = useState("en");
    const [themeColor, setThemeColor] = useState("#09090b");
    const [indexPage, setIndexPage] = useState(true);
    const [followLinks, setFollowLinks] = useState(true);

    // Open Graph & Twitter
    const [siteName, setSiteName] = useState("CodeWithAjoyDas");
    const [ogType, setOgType] = useState<"website" | "article" | "profile">(
        "website",
    );
    const [ogLocale, setOgLocale] = useState("en_US");
    const [ogImage, setOgImage] = useState(
        "https://codewithajoydas.in/opengraph-image",
    );
    const [twitterCard, setTwitterCard] = useState<
        "summary_large_image" | "summary"
    >("summary_large_image");
    const [twitterHandle, setTwitterHandle] = useState("@codewithajoydas");

    const [copied, setCopied] = useState<"html" | "next" | null>(null);

    const robotsContent = `${indexPage ? "index" : "noindex"}, ${
        followLinks ? "follow" : "nofollow"
    }`;

    const resetDefaults = () => {
        setTitle("Ajoy Das — Full-Stack Software Developer");
        setDescription(
            "Full-stack web applications, developer tools, technical guides, and open-source utilities built with Next.js and TypeScript.",
        );
        setKeywords(
            "Next.js, TypeScript, React, full-stack developer, web development, CodeWithAjoyDas",
        );
        setAuthor("Ajoy Das");
        setCanonical("https://codewithajoydas.in");
        setLang("en");
        setThemeColor("#09090b");
        setIndexPage(true);
        setFollowLinks(true);
        setSiteName("CodeWithAjoyDas");
        setOgType("website");
        setOgLocale("en_US");
        setOgImage("https://codewithajoydas.in/opengraph-image");
        setTwitterCard("summary_large_image");
        setTwitterHandle("@codewithajoydas");
    };

    const htmlOutput = useMemo(() => {
        const lines: string[] = [
            `<!-- Primary Meta Tags -->`,
            `<meta charset="utf-8" />`,
            `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
            `<title>${title}</title>`,
            `<meta name="title" content="${title}" />`,
            `<meta name="description" content="${description}" />`,
        ];

        if (keywords.trim()) {
            lines.push(`<meta name="keywords" content="${keywords.trim()}" />`);
        }
        if (author.trim()) {
            lines.push(`<meta name="author" content="${author.trim()}" />`);
        }
        lines.push(`<meta name="robots" content="${robotsContent}" />`);
        lines.push(`<meta name="language" content="${lang || "en"}" />`);
        lines.push(`<meta name="theme-color" content="${themeColor}" />`);
        if (canonical.trim()) {
            lines.push(`<link rel="canonical" href="${canonical.trim()}" />`);
        }

        lines.push(``);
        lines.push(`<!-- Open Graph / Facebook -->`);
        lines.push(`<meta property="og:type" content="${ogType}" />`);
        if (canonical.trim()) {
            lines.push(
                `<meta property="og:url" content="${canonical.trim()}" />`,
            );
        }
        lines.push(`<meta property="og:title" content="${title}" />`);
        lines.push(
            `<meta property="og:description" content="${description}" />`,
        );
        if (siteName.trim()) {
            lines.push(
                `<meta property="og:site_name" content="${siteName.trim()}" />`,
            );
        }
        lines.push(`<meta property="og:locale" content="${ogLocale}" />`);
        if (ogImage.trim()) {
            lines.push(
                `<meta property="og:image" content="${ogImage.trim()}" />`,
            );
        }

        lines.push(``);
        lines.push(`<!-- X (Twitter) -->`);
        lines.push(`<meta name="twitter:card" content="${twitterCard}" />`);
        if (canonical.trim()) {
            lines.push(
                `<meta name="twitter:url" content="${canonical.trim()}" />`,
            );
        }
        lines.push(`<meta name="twitter:title" content="${title}" />`);
        lines.push(
            `<meta name="twitter:description" content="${description}" />`,
        );
        if (twitterHandle.trim()) {
            lines.push(
                `<meta name="twitter:creator" content="${twitterHandle.trim()}" />`,
            );
        }
        if (ogImage.trim()) {
            lines.push(
                `<meta name="twitter:image" content="${ogImage.trim()}" />`,
            );
        }

        return lines.join("\n");
    }, [
        title,
        description,
        keywords,
        author,
        robotsContent,
        lang,
        themeColor,
        canonical,
        ogType,
        siteName,
        ogLocale,
        ogImage,
        twitterCard,
        twitterHandle,
    ]);

    const nextjsOutput = useMemo(() => {
        const keywordList = keywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean);

        const metadataObj = {
            title,
            description,
            ...(keywordList.length > 0 ? { keywords: keywordList } : {}),
            ...(author.trim() ? { authors: [{ name: author.trim() }] } : {}),
            ...(canonical.trim()
                ? { alternates: { canonical: canonical.trim() } }
                : {}),
            robots: {
                index: indexPage,
                follow: followLinks,
            },
            openGraph: {
                type: ogType,
                locale: ogLocale,
                url: canonical.trim() || undefined,
                siteName: siteName.trim() || undefined,
                title,
                description,
                ...(ogImage.trim()
                    ? {
                          images: [
                              {
                                  url: ogImage.trim(),
                                  width: 1200,
                                  height: 630,
                                  alt: title,
                              },
                          ],
                      }
                    : {}),
            },
            twitter: {
                card: twitterCard,
                title,
                description,
                ...(twitterHandle.trim()
                    ? { creator: twitterHandle.trim() }
                    : {}),
                ...(ogImage.trim() ? { images: [ogImage.trim()] } : {}),
            },
        };

        return `import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "${themeColor}",
};

export const metadata: Metadata = ${JSON.stringify(metadataObj, null, 2)};`;
    }, [
        title,
        description,
        keywords,
        author,
        canonical,
        indexPage,
        followLinks,
        ogType,
        ogLocale,
        siteName,
        ogImage,
        twitterCard,
        twitterHandle,
        themeColor,
    ]);

    const handleCopy = (type: "html" | "next") => {
        navigator.clipboard.writeText(
            type === "html" ? htmlOutput : nextjsOutput,
        );
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const titleOk = title.length >= 30 && title.length <= 60;
    const descOk = description.length >= 70 && description.length <= 160;

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
                <div className="space-y-1">
                    <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                        <Tags className="h-6 w-6" />
                        Meta Tag Generator
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Generate clean HTML{" "}
                        <code className="text-xs">&lt;meta&gt;</code> tags and
                        Next.js App Router{" "}
                        <code className="text-xs">metadata</code> objects with
                        zero sign-in required.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button variant="ghost" size="sm" onClick={resetDefaults}>
                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                        Reset
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy("html")}
                    >
                        {copied === "html" ? (
                            <Check className="mr-1.5 h-3.5 w-3.5" />
                        ) : (
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        {copied === "html" ? "Copied HTML" : "Copy HTML"}
                    </Button>
                    <Button size="sm" onClick={() => handleCopy("next")}>
                        {copied === "next" ? (
                            <Check className="mr-1.5 h-3.5 w-3.5" />
                        ) : (
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        {copied === "next" ? "Copied Next.js" : "Copy Next.js"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Form */}
                <Card className="p-5 lg:col-span-6">
                    <Tabs defaultValue="primary" className="space-y-4">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="primary" className="text-xs">
                                Primary SEO
                            </TabsTrigger>
                            <TabsTrigger value="social" className="text-xs">
                                Open Graph & X
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="primary" className="space-y-4">
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs">
                                        Page Title
                                    </Label>
                                    <Badge
                                        variant={
                                            titleOk ? "secondary" : "outline"
                                        }
                                        className="font-mono text-[10px]"
                                    >
                                        {title.length}/60
                                    </Badge>
                                </div>
                                <Input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs">
                                        Meta Description
                                    </Label>
                                    <Badge
                                        variant={
                                            descOk ? "secondary" : "outline"
                                        }
                                        className="font-mono text-[10px]"
                                    >
                                        {description.length}/160
                                    </Badge>
                                </div>
                                <Textarea
                                    rows={3}
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">
                                    Keywords (comma-separated)
                                </Label>
                                <Input
                                    value={keywords}
                                    onChange={(e) =>
                                        setKeywords(e.target.value)
                                    }
                                    className="text-xs"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label className="text-xs">Author</Label>
                                    <Input
                                        value={author}
                                        onChange={(e) =>
                                            setAuthor(e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">Language</Label>
                                    <Input
                                        value={lang}
                                        onChange={(e) =>
                                            setLang(e.target.value)
                                        }
                                        className="h-8 font-mono text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-2 space-y-1.5">
                                    <Label className="text-xs">
                                        Canonical URL
                                    </Label>
                                    <Input
                                        value={canonical}
                                        onChange={(e) =>
                                            setCanonical(e.target.value)
                                        }
                                        className="h-8 font-mono text-xs"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">
                                        Theme Color
                                    </Label>
                                    <div className="flex gap-1.5">
                                        <input
                                            type="color"
                                            value={themeColor}
                                            onChange={(e) =>
                                                setThemeColor(e.target.value)
                                            }
                                            className="h-8 w-8 cursor-pointer rounded border"
                                        />
                                        <Input
                                            value={themeColor}
                                            onChange={(e) =>
                                                setThemeColor(e.target.value)
                                            }
                                            className="h-8 font-mono text-[11px]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2.5 border-t pt-3 text-xs">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="sw-index">
                                        Allow search engines to index
                                    </Label>
                                    <Switch
                                        id="sw-index"
                                        checked={indexPage}
                                        onCheckedChange={setIndexPage}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="sw-follow">
                                        Allow bots to follow links
                                    </Label>
                                    <Switch
                                        id="sw-follow"
                                        checked={followLinks}
                                        onCheckedChange={setFollowLinks}
                                    />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="social" className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label className="text-xs">
                                        og:site_name
                                    </Label>
                                    <Input
                                        value={siteName}
                                        onChange={(e) =>
                                            setSiteName(e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">og:type</Label>
                                    <select
                                        value={ogType}
                                        onChange={(e) =>
                                            setOgType(
                                                e.target.value as
                                                    | "website"
                                                    | "article"
                                                    | "profile",
                                            )
                                        }
                                        className="border-input bg-background h-8 w-full rounded-md border px-2 text-xs"
                                    >
                                        <option value="website">website</option>
                                        <option value="article">article</option>
                                        <option value="profile">profile</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">og:image URL</Label>
                                <Input
                                    value={ogImage}
                                    onChange={(e) => setOgImage(e.target.value)}
                                    className="h-8 font-mono text-xs"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label className="text-xs">og:locale</Label>
                                    <Input
                                        value={ogLocale}
                                        onChange={(e) =>
                                            setOgLocale(e.target.value)
                                        }
                                        className="h-8 font-mono text-xs"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">
                                        twitter:card
                                    </Label>
                                    <select
                                        value={twitterCard}
                                        onChange={(e) =>
                                            setTwitterCard(
                                                e.target.value as
                                                    | "summary_large_image"
                                                    | "summary",
                                            )
                                        }
                                        className="border-input bg-background h-8 w-full rounded-md border px-2 text-xs"
                                    >
                                        <option value="summary_large_image">
                                            summary_large_image
                                        </option>
                                        <option value="summary">summary</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">
                                    X / Twitter Creator Handle
                                </Label>
                                <Input
                                    value={twitterHandle}
                                    onChange={(e) =>
                                        setTwitterHandle(e.target.value)
                                    }
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                        </TabsContent>
                    </Tabs>
                </Card>

                {/* Right: Health Check + Code Output */}
                <div className="space-y-4 lg:col-span-6">
                    <Card className="grid grid-cols-3 gap-2 p-4 text-xs">
                        <div className="flex items-center gap-1.5">
                            {titleOk ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            ) : (
                                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                            )}
                            <span>Title: {title.length}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            {descOk ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            ) : (
                                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                            )}
                            <span>Desc: {description.length}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            <span className="truncate font-mono">
                                {robotsContent}
                            </span>
                        </div>
                    </Card>

                    <Tabs defaultValue="html">
                        <TabsList>
                            <TabsTrigger value="html" className="text-xs">
                                HTML &lt;meta&gt;
                            </TabsTrigger>
                            <TabsTrigger value="next" className="text-xs">
                                Next.js metadata
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="html" className="pt-2">
                            <pre className="max-h-[65vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
                                <code>{htmlOutput}</code>
                            </pre>
                        </TabsContent>

                        <TabsContent value="next" className="pt-2">
                            <pre className="max-h-[65vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
                                <code>{nextjsOutput}</code>
                            </pre>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
