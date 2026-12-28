"use client";

import { useState, useMemo } from "react";
import {
    Globe,
    Loader2,
    Sun,
    Moon,
    Copy,
    Check,
    AlertCircle,
    Image as ImageIcon,
    MessageSquare,
    Heart,
    Repeat2,
    Share,
    ThumbsUp,
    Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateNextMetadata, generateHtmlTags } from "@/lib/seo-codegen";

export default function SocialPreviewsPage() {
    const [fetchUrl, setFetchUrl] = useState("");
    const [fetching, setFetching] = useState(false);
    const [fetchError, setFetchError] = useState("");

    // Social / Open Graph fields
    const [url, setUrl] = useState("https://codewithajoydas.in");
    const [siteName, setSiteName] = useState("CodeWithAjoyDas");
    const [handle, setHandle] = useState("@codewithajoydas");
    const [title, setTitle] = useState(
        "Ajoy Das — Full-Stack Software Developer",
    );
    const [description, setDescription] = useState(
        "Full-stack projects, developer tools, technical deep dives, and interactive JavaScript tutorials.",
    );
    const [ogImage, setOgImage] = useState(
        "https://codewithajoydas.in/opengraph-image",
    );
    const [darkMode, setDarkMode] = useState(true);
    const [largeCard, setLargeCard] = useState(true);
    const [copied, setCopied] = useState<"html" | "next" | null>(null);

    const domain = useMemo(() => {
        try {
            const cleaned = url.startsWith("http") ? url : `https://${url}`;
            return new URL(cleaned).hostname;
        } catch {
            return "codewithajoydas.in";
        }
    }, [url]);

    const handleFetch = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleaned = fetchUrl.trim();
        if (!cleaned) return;
        const normalized = cleaned.startsWith("http")
            ? cleaned
            : `https://${cleaned}`;

        setFetching(true);
        setFetchError("");
        try {
            const res = await fetch("/api/fetch-meta", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: normalized }),
            });
            const json = await res.json();
            if (!res.ok) {
                setFetchError(json.error || "Could not fetch Open Graph tags.");
                return;
            }

            setUrl(json.url || normalized);
            setSiteName(json.siteName || new URL(normalized).hostname);
            if (json.ogTitle || json.title)
                setTitle(json.ogTitle || json.title);
            if (json.ogDescription || json.description) {
                setDescription(json.ogDescription || json.description);
            }
            if (json.ogImage) setOgImage(json.ogImage);
        } catch {
            setFetchError("Network error while fetching URL.");
        } finally {
            setFetching(false);
        }
    };

    const payload = { url, title, description, ogImage, siteName, handle };

    const handleCopy = (type: "html" | "next") => {
        const code =
            type === "html"
                ? generateHtmlTags(payload)
                : generateNextMetadata(payload);
        navigator.clipboard.writeText(code);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const ImageBox = ({ className = "" }: { className?: string }) =>
        ogImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={ogImage}
                alt={title}
                className={`bg-muted object-cover ${className}`}
            />
        ) : (
            <div
                className={`bg-muted text-muted-foreground flex flex-col items-center justify-center gap-1 text-xs ${className}`}
            >
                <ImageIcon className="h-5 w-5 opacity-60" />
                <span>No og:image</span>
            </div>
        );

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header + Fetch Bar */}
            <div className="space-y-4 border-b pb-5">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Social Media Previews
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            Preview how your Open Graph & Twitter Card metadata
                            renders across X, LinkedIn, Discord, WhatsApp,
                            Slack, and Facebook.
                        </p>
                    </div>
                    <div className="flex gap-2">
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
                            {copied === "next"
                                ? "Copied Next.js"
                                : "Copy Next.js"}
                        </Button>
                    </div>
                </div>

                <form onSubmit={handleFetch} className="flex max-w-2xl gap-2">
                    <div className="relative flex-1">
                        <Globe className="text-muted-foreground absolute top-2.5 left-3 h-4 w-4" />
                        <Input
                            value={fetchUrl}
                            onChange={(e) => setFetchUrl(e.target.value)}
                            placeholder="https://codewithajoydas.in — paste a URL to load OG tags"
                            className="pl-9 font-mono text-sm"
                        />
                    </div>
                    <Button type="submit" disabled={fetching}>
                        {fetching ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Fetching...
                            </>
                        ) : (
                            "Fetch OG Tags"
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
                {/* Left: Metadata Editor */}
                <Card className="h-fit space-y-4 p-5 lg:col-span-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold">
                            Open Graph Metadata
                        </h2>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setDarkMode((prev) => !prev)}
                            title="Toggle Light / Dark card previews"
                        >
                            {darkMode ? (
                                <Sun className="h-4 w-4" />
                            ) : (
                                <Moon className="h-4 w-4" />
                            )}
                        </Button>
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs">og:title</Label>
                            <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                            >
                                {title.length}/70
                            </Badge>
                        </div>
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Page title"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs">og:description</Label>
                            <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                            >
                                {description.length}/200
                            </Badge>
                        </div>
                        <Textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Short summary for social feeds"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs">
                            og:image URL (1200×630 recommended)
                        </Label>
                        <Input
                            value={ogImage}
                            onChange={(e) => setOgImage(e.target.value)}
                            placeholder="https://domain.com/og-image.png"
                            className="font-mono text-xs"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs">Canonical URL</Label>
                        <Input
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            className="font-mono text-xs"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs">og:site_name</Label>
                            <Input
                                value={siteName}
                                onChange={(e) => setSiteName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">
                                X / Twitter Handle
                            </Label>
                            <Input
                                value={handle}
                                onChange={(e) => setHandle(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-3">
                        <Label htmlFor="large-card" className="text-xs">
                            summary_large_image (X)
                        </Label>
                        <Switch
                            id="large-card"
                            checked={largeCard}
                            onCheckedChange={setLargeCard}
                        />
                    </div>
                </Card>

                {/* Right: Platform Previews */}
                <div className="space-y-6 lg:col-span-8">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {/* X (Twitter) */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                                X (Twitter)
                            </p>
                            <div
                                className={`space-y-3 rounded-xl border p-4 ${
                                    darkMode
                                        ? "border-zinc-800 bg-black text-zinc-100"
                                        : "border-zinc-200 bg-white text-zinc-900"
                                }`}
                            >
                                <div className="flex items-center gap-2 text-xs">
                                    <div className="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-full font-semibold">
                                        {(siteName || domain)
                                            .slice(0, 1)
                                            .toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">
                                            {siteName || domain}
                                        </p>
                                        <p className="truncate opacity-60">
                                            {handle || `@${domain}`}
                                        </p>
                                    </div>
                                </div>

                                {largeCard ? (
                                    <div
                                        className={`overflow-hidden rounded-xl border ${
                                            darkMode
                                                ? "border-zinc-800"
                                                : "border-zinc-200"
                                        }`}
                                    >
                                        <div className="relative aspect-[1.91/1] w-full">
                                            {/* eslint-disable-next-line react-hooks/static-components */}
                                            <ImageBox className="h-full w-full" />
                                            <span className="absolute bottom-2 left-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] text-white">
                                                {domain}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        className={`flex overflow-hidden rounded-xl border ${
                                            darkMode
                                                ? "border-zinc-800"
                                                : "border-zinc-200"
                                        }`}
                                    >
                                        {/* eslint-disable-next-line react-hooks/static-components */}
                                        <ImageBox className="h-24 w-24 shrink-0" />
                                        <div className="flex min-w-0 flex-col justify-center p-2.5 text-xs">
                                            <p className="truncate opacity-60">
                                                {domain}
                                            </p>
                                            <p className="line-clamp-1 font-semibold">
                                                {title}
                                            </p>
                                            <p className="line-clamp-2 opacity-75">
                                                {description}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-between pt-1 text-[11px] opacity-60">
                                    <span className="flex items-center gap-1">
                                        <MessageSquare className="h-3.5 w-3.5" />{" "}
                                        12
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Repeat2 className="h-3.5 w-3.5" /> 24
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Heart className="h-3.5 w-3.5" /> 148
                                    </span>
                                    <Share className="h-3.5 w-3.5" />
                                </div>
                            </div>
                        </div>

                        {/* LinkedIn */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                                LinkedIn
                            </p>
                            <div
                                className={`overflow-hidden rounded-xl border ${
                                    darkMode
                                        ? "border-zinc-800 bg-[#1b1f23] text-zinc-100"
                                        : "border-zinc-200 bg-white text-zinc-900"
                                }`}
                            >
                                <div className="aspect-[1.91/1] w-full">
                                    {/* eslint-disable-next-line react-hooks/static-components */}
                                    <ImageBox className="h-full w-full" />
                                </div>
                                <div
                                    className={`space-y-0.5 border-t p-3 ${
                                        darkMode
                                            ? "border-zinc-800 bg-[#272c31]"
                                            : "border-zinc-200 bg-[#f3f6f8]"
                                    }`}
                                >
                                    <p className="line-clamp-1 text-sm font-semibold">
                                        {title}
                                    </p>
                                    <p className="truncate text-xs opacity-60">
                                        {domain}
                                    </p>
                                </div>
                                <div className="flex justify-around p-2 text-xs opacity-70">
                                    <span className="flex items-center gap-1">
                                        <ThumbsUp className="h-3.5 w-3.5" />{" "}
                                        Like
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <MessageSquare className="h-3.5 w-3.5" />{" "}
                                        Comment
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Send className="h-3.5 w-3.5" /> Send
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Discord */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                                Discord
                            </p>
                            <div
                                className={`rounded-xl border p-4 ${
                                    darkMode
                                        ? "border-zinc-800 bg-[#313338] text-zinc-100"
                                        : "border-zinc-200 bg-[#f2f3f5] text-zinc-900"
                                }`}
                            >
                                <div
                                    className={`space-y-2 rounded-md border-l-4 border-l-indigo-500 p-3 ${
                                        darkMode ? "bg-[#2b2d31]" : "bg-white"
                                    }`}
                                >
                                    <p className="text-[11px] opacity-70">
                                        {siteName || domain}
                                    </p>
                                    <p className="text-sm font-semibold text-blue-500 hover:underline">
                                        {title}
                                    </p>
                                    <p className="line-clamp-2 text-xs opacity-80">
                                        {description}
                                    </p>
                                    <div className="overflow-hidden rounded-md pt-1">
                                        {/* eslint-disable-next-line react-hooks/static-components */}
                                        <ImageBox className="aspect-[1.91/1] w-full rounded-md" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* WhatsApp */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                                WhatsApp
                            </p>
                            <div
                                className={`rounded-xl border p-4 ${
                                    darkMode
                                        ? "border-zinc-800 bg-[#0b141a] text-zinc-100"
                                        : "border-zinc-200 bg-[#efeae2] text-zinc-900"
                                }`}
                            >
                                <div
                                    className={`overflow-hidden rounded-lg p-1.5 shadow-sm ${
                                        darkMode
                                            ? "bg-[#005c4b]"
                                            : "bg-[#d9fdd3]"
                                    }`}
                                >
                                    <div
                                        className={`overflow-hidden rounded-md ${
                                            darkMode
                                                ? "bg-[#025144]"
                                                : "bg-[#cbf5c4]"
                                        }`}
                                    >
                                        {/* eslint-disable-next-line react-hooks/static-components */}
                                        <ImageBox className="aspect-[1.91/1] w-full" />
                                        <div className="space-y-0.5 p-2.5 text-xs">
                                            <p className="line-clamp-1 font-semibold">
                                                {title}
                                            </p>
                                            <p className="line-clamp-2 opacity-80">
                                                {description}
                                            </p>
                                            <p className="truncate text-[10px] opacity-60">
                                                {domain}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="truncate px-1 pt-1.5 text-xs text-sky-400 underline">
                                        {url}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Slack */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                                Slack
                            </p>
                            <div
                                className={`rounded-xl border p-4 ${
                                    darkMode
                                        ? "border-zinc-800 bg-[#1a1d21] text-zinc-100"
                                        : "border-zinc-200 bg-white text-zinc-900"
                                }`}
                            >
                                <div className="space-y-1.5 border-l-4 border-zinc-400 pl-3 text-xs">
                                    <p className="font-semibold opacity-90">
                                        {siteName || domain}
                                    </p>
                                    <p className="text-sm font-semibold text-sky-500">
                                        {title}
                                    </p>
                                    <p className="line-clamp-2 opacity-80">
                                        {description}
                                    </p>
                                    <div className="pt-1">
                                        {/* eslint-disable-next-line react-hooks/static-components */}
                                        <ImageBox className="aspect-[1.91/1] w-full rounded-md border border-zinc-500/20" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Facebook */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                                Facebook
                            </p>
                            <div
                                className={`overflow-hidden rounded-xl border ${
                                    darkMode
                                        ? "border-zinc-800 bg-[#242526] text-zinc-100"
                                        : "border-zinc-200 bg-white text-zinc-900"
                                }`}
                            >
                                {/* eslint-disable-next-line react-hooks/static-components */}
                                <ImageBox className="aspect-[1.91/1] w-full" />
                                <div
                                    className={`space-y-0.5 border-t p-3 ${
                                        darkMode
                                            ? "border-zinc-700 bg-[#3a3b3c]"
                                            : "border-zinc-200 bg-[#f0f2f5]"
                                    }`}
                                >
                                    <p className="truncate text-[10px] tracking-wide uppercase opacity-60">
                                        {domain}
                                    </p>
                                    <p className="line-clamp-1 text-sm font-semibold">
                                        {title}
                                    </p>
                                    <p className="line-clamp-1 text-xs opacity-75">
                                        {description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Code Export */}
                    <Tabs defaultValue="html">
                        <TabsList>
                            <TabsTrigger value="html" className="text-xs">
                                HTML Meta Tags
                            </TabsTrigger>
                            <TabsTrigger value="next" className="text-xs">
                                Next.js Metadata
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="html">
                            <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                                <code>{generateHtmlTags(payload)}</code>
                            </pre>
                        </TabsContent>
                        <TabsContent value="next">
                            <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                                <code>{generateNextMetadata(payload)}</code>
                            </pre>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
