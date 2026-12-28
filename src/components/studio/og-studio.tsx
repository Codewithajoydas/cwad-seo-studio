"use client";

import { useState, useRef } from "react";
import { toPng } from "html-to-image";
import {
    Download,
    Copy,
    Check,
    Globe,
    Sun,
    Moon,
    Sparkles,
    AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { OgData, OgTheme } from "@/types/og";
import { generateNextMetadataCode } from "@/lib/og-templates";

const INITIAL_DATA: OgData = {
    url: "https://codewithajoydas.in",
    siteName: "codewithajoydas.in",
    title: "OpenGraph & Social Preview Studio",
    description:
        "Inspect live meta tags, preview link cards across platforms, generate favicons, and export Next.js metadata in one click.",
    image: "",
    handle: "@codewithajoydas",
    theme: "dark-minimal",
    accentColor: "#3b82f6",
};

const PRESETS: { label: string; data: Partial<OgData> }[] = [
    {
        label: "Portfolio",
        data: {
            siteName: "codewithajoydas.in",
            title: "Ajoy Das — Full-Stack Developer",
            description:
                "Building modern web apps, developer tools, and open-source utilities with Next.js, TypeScript, and Docker.",
            handle: "@codewithajoydas",
            theme: "dark-minimal",
            accentColor: "#3b82f6",
        },
    },
    {
        label: "SaaS Launch",
        data: {
            siteName: "cwad-qr.codewithajoydas.in",
            title: "Generate & Scan QR Codes Instantly",
            description:
                "A fast, privacy-first QR code studio built for developers and creators. Zero sign-up required.",
            handle: "@codewithajoydas",
            theme: "gradient-mesh",
            accentColor: "#8b5cf6",
        },
    },
    {
        label: "Blog Post",
        data: {
            siteName: "codewithajoydas.in/articles",
            title: "Mastering Browser LocalStorage API",
            description:
                "Learn JSON handling, cross-tab sync, storage limits, and XSS safety with a persistent Dark Mode example.",
            handle: "@codewithajoydas",
            theme: "brand-bold",
            accentColor: "#10b981",
        },
    },
];

const FAVICON_SIZES = [
    { size: 16, name: "favicon-16x16.png", label: "16×16 Tab" },
    { size: 32, name: "favicon-32x32.png", label: "32×32 Standard" },
    { size: 180, name: "apple-touch-icon.png", label: "180×180 Apple" },
    { size: 512, name: "android-chrome-512x512.png", label: "512×512 PWA" },
];

export function OgStudio() {
    const [data, setData] = useState<OgData>(INITIAL_DATA);
    const [fetchUrl, setFetchUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [copied, setCopied] = useState<"next" | "html" | null>(null);
    const [feedTheme, setFeedTheme] = useState<"dark" | "light">("dark");

    // Favicon state
    const [favText, setFavText] = useState("AD");
    const [favBg, setFavBg] = useState("#09090b");
    const [favColor, setFavColor] = useState("#ffffff");
    const [favRadius, setFavRadius] = useState(24); // percentage
    const [favFontSize, setFavFontSize] = useState(46); // percentage

    const cardRef = useRef<HTMLDivElement>(null);

    const handleFetch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!fetchUrl) return;
        setLoading(true);
        setFetchError("");
        try {
            const normalized = fetchUrl.startsWith("http")
                ? fetchUrl
                : `https://${fetchUrl}`;
            const res = await fetch("/api/fetch-meta", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: normalized }),
            });
            const json = await res.json();
            if (!res.ok) {
                setFetchError(json.error || "Could not fetch meta tags.");
                return;
            }
            setData((prev) => ({ ...prev, ...json }));
        } catch {
            setFetchError("Network error while fetching URL.");
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPng = async () => {
        if (!cardRef.current) return;
        const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
        const link = document.createElement("a");
        link.download = "og-image.png";
        link.href = dataUrl;
        link.click();
    };

    // Pure Canvas Favicon exporter (exact pixel sizes, zero DOM distortion)
    const downloadFavicon = (size: number, filename: string) => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const radiusPx = (favRadius / 100) * (size / 2);

        ctx.fillStyle = favBg;
        ctx.beginPath();
        ctx.roundRect(0, 0, size, size, radiusPx);
        ctx.fill();

        ctx.fillStyle = favColor;
        ctx.font = `700 ${Math.round((favFontSize / 100) * size)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(favText.slice(0, 3), size / 2, size / 2 + size * 0.03);

        const link = document.createElement("a");
        link.download = filename;
        link.href = canvas.toDataURL("image/png");
        link.click();
    };

    const downloadAllFavicons = () => {
        FAVICON_SIZES.forEach((item, idx) => {
            setTimeout(() => downloadFavicon(item.size, item.name), idx * 180);
        });
    };

    const htmlMetaCode = `<title>${data.title}</title>
<meta name="description" content="${data.description}" />
<meta property="og:title" content="${data.title}" />
<meta property="og:description" content="${data.description}" />
<meta property="og:url" content="${data.url}" />
<meta property="og:site_name" content="${data.siteName}" />
<meta property="og:image" content="${data.image || "/og-image.png"}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${data.title}" />
<meta name="twitter:description" content="${data.description}" />
<meta name="twitter:creator" content="${data.handle}" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`;

    const handleCopyCode = (type: "next" | "html") => {
        const content =
            type === "next" ? generateNextMetadataCode(data) : htmlMetaCode;
        navigator.clipboard.writeText(content);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const isDarkFeed = feedTheme === "dark";
    const titleWarning = data.title.length > 60;
    const descWarning = data.description.length > 160;

    return (
        <div className="mx-auto max-w-7xl space-y-6 p-6">
            {/* Top URL Inspector + Presets */}
            <div className="space-y-3">
                <form onSubmit={handleFetch} className="flex gap-2">
                    <div className="relative flex-1">
                        <Globe className="text-muted-foreground absolute top-2.5 left-3 h-4 w-4" />
                        <Input
                            value={fetchUrl}
                            onChange={(e) => setFetchUrl(e.target.value)}
                            placeholder="https://example.com — paste any URL to inspect its tags"
                            className="pl-9"
                        />
                    </div>
                    <Button type="submit" disabled={loading}>
                        {loading ? "Fetching..." : "Inspect URL"}
                    </Button>
                </form>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-muted-foreground flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" /> Quick presets:
                    </span>
                    {PRESETS.map((preset) => (
                        <Button
                            key={preset.label}
                            type="button"
                            variant="secondary"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() =>
                                setData((prev) => ({ ...prev, ...preset.data }))
                            }
                        >
                            {preset.label}
                        </Button>
                    ))}
                    {fetchError && (
                        <span className="text-destructive ml-auto flex items-center gap-1">
                            <AlertCircle className="h-3.5 w-3.5" /> {fetchError}
                        </span>
                    )}
                </div>
            </div>

            {/* Split Workspace */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Controls */}
                <Card className="space-y-4 p-5 lg:col-span-4">
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label>Title</Label>
                            <Badge
                                variant={
                                    titleWarning ? "destructive" : "secondary"
                                }
                                className="text-[10px]"
                            >
                                {data.title.length}/60
                            </Badge>
                        </div>
                        <Input
                            value={data.title}
                            onChange={(e) =>
                                setData({ ...data, title: e.target.value })
                            }
                        />
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label>Description</Label>
                            <Badge
                                variant={
                                    descWarning ? "destructive" : "secondary"
                                }
                                className="text-[10px]"
                            >
                                {data.description.length}/160
                            </Badge>
                        </div>
                        <Textarea
                            rows={3}
                            value={data.description}
                            onChange={(e) =>
                                setData({
                                    ...data,
                                    description: e.target.value,
                                })
                            }
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label>Site Name</Label>
                            <Input
                                value={data.siteName}
                                onChange={(e) =>
                                    setData({
                                        ...data,
                                        siteName: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Handle</Label>
                            <Input
                                value={data.handle}
                                onChange={(e) =>
                                    setData({ ...data, handle: e.target.value })
                                }
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label>Card Theme</Label>
                            <Select
                                value={data.theme}
                                onValueChange={(value) => {
                                    if (!value) return;
                                    setData((prev) => ({
                                        ...prev,
                                        theme: value,
                                    }));
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="dark-minimal">
                                        Dark Minimal
                                    </SelectItem>
                                    <SelectItem value="brand-bold">
                                        Brand Bold
                                    </SelectItem>
                                    <SelectItem value="gradient-mesh">
                                        Gradient Mesh
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Accent Color</Label>
                            <Input
                                type="color"
                                value={data.accentColor}
                                onChange={(e) =>
                                    setData({
                                        ...data,
                                        accentColor: e.target.value,
                                    })
                                }
                                className="h-10 p-1"
                            />
                        </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <Button onClick={handleDownloadPng} className="flex-1">
                            <Download className="mr-2 h-4 w-4" /> Export OG PNG
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => handleCopyCode("next")}
                        >
                            {copied === "next" ? (
                                <Check className="mr-2 h-4 w-4" />
                            ) : (
                                <Copy className="mr-2 h-4 w-4" />
                            )}
                            {copied === "next" ? "Copied" : "Copy"}
                        </Button>
                    </div>
                </Card>

                {/* Right: Live Canvas, Previews, Favicon Generator & Code */}
                <div className="space-y-4 lg:col-span-8">
                    <Tabs defaultValue="canvas">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <TabsList className="flex-wrap">
                                <TabsTrigger value="canvas">
                                    OG Card
                                </TabsTrigger>
                                <TabsTrigger value="x">X / Twitter</TabsTrigger>
                                <TabsTrigger value="linkedin">
                                    LinkedIn
                                </TabsTrigger>
                                <TabsTrigger value="whatsapp">
                                    WhatsApp
                                </TabsTrigger>
                                <TabsTrigger value="discord">
                                    Discord
                                </TabsTrigger>
                                <TabsTrigger value="favicon">
                                    Favicon Gen
                                </TabsTrigger>
                                <TabsTrigger value="code">
                                    Code Export
                                </TabsTrigger>
                            </TabsList>

                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() =>
                                    setFeedTheme((prev) =>
                                        prev === "dark" ? "light" : "dark",
                                    )
                                }
                                title="Toggle preview feed theme"
                            >
                                {isDarkFeed ? (
                                    <Sun className="h-4 w-4" />
                                ) : (
                                    <Moon className="h-4 w-4" />
                                )}
                            </Button>
                        </div>

                        {/* 1. OG CARD CANVAS */}
                        <TabsContent value="canvas" className="pt-4">
                            <div
                                ref={cardRef}
                                className={`relative flex aspect-[1200/630] w-full flex-col justify-between overflow-hidden rounded-xl border p-10 shadow-2xl ${
                                    data.theme === "brand-bold"
                                        ? "border-zinc-200 bg-white text-zinc-950"
                                        : "border-zinc-800 bg-zinc-950 text-white"
                                }`}
                                style={
                                    data.theme === "gradient-mesh"
                                        ? {
                                              background: `radial-gradient(circle at 85% 20%, ${data.accentColor}66 0%, #09090b 55%), radial-gradient(circle at 15% 85%, ${data.accentColor}33 0%, #09090b 60%)`,
                                          }
                                        : undefined
                                }
                            >
                                {data.theme === "dark-minimal" && (
                                    <div
                                        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
                                        style={{
                                            backgroundColor: data.accentColor,
                                        }}
                                    />
                                )}
                                <div
                                    className={`flex items-center justify-between text-sm font-medium ${
                                        data.theme === "brand-bold"
                                            ? "text-zinc-600"
                                            : "text-zinc-400"
                                    }`}
                                >
                                    <span>{data.siteName}</span>
                                    <span>{data.handle}</span>
                                </div>
                                <div className="space-y-3">
                                    <h2 className="text-4xl font-bold tracking-tight">
                                        {data.title}
                                    </h2>
                                    <p
                                        className={`max-w-2xl text-lg ${
                                            data.theme === "brand-bold"
                                                ? "text-zinc-600"
                                                : "text-zinc-400"
                                        }`}
                                    >
                                        {data.description}
                                    </p>
                                </div>
                                <div
                                    className="h-1.5 w-24 rounded-full"
                                    style={{
                                        backgroundColor: data.accentColor,
                                    }}
                                />
                            </div>
                        </TabsContent>

                        {/* 2. X / TWITTER */}
                        <TabsContent value="x" className="pt-4">
                            <div
                                className={`max-w-md overflow-hidden rounded-2xl border ${
                                    isDarkFeed
                                        ? "border-zinc-800 bg-black text-white"
                                        : "border-zinc-200 bg-white text-zinc-900"
                                }`}
                            >
                                <div
                                    className="flex aspect-[1.91/1] items-center justify-center px-6 text-center text-lg font-semibold text-white"
                                    style={{
                                        background: `linear-gradient(135deg, #09090b, ${data.accentColor}99)`,
                                    }}
                                >
                                    {data.title}
                                </div>
                                <div className="space-y-0.5 p-3">
                                    <p className="text-xs text-zinc-500">
                                        {data.siteName}
                                    </p>
                                    <p className="truncate text-sm font-semibold">
                                        {data.title}
                                    </p>
                                    <p
                                        className={`line-clamp-2 text-xs ${
                                            isDarkFeed
                                                ? "text-zinc-400"
                                                : "text-zinc-600"
                                        }`}
                                    >
                                        {data.description}
                                    </p>
                                </div>
                            </div>
                        </TabsContent>

                        {/* 3. LINKEDIN */}
                        <TabsContent value="linkedin" className="pt-4">
                            <div
                                className={`max-w-lg overflow-hidden rounded-lg border ${
                                    isDarkFeed
                                        ? "border-zinc-700 bg-[#1b1f23] text-white"
                                        : "border-zinc-200 bg-[#eef3f8] text-zinc-900"
                                }`}
                            >
                                <div
                                    className="flex aspect-[1.91/1] items-center justify-center px-8 text-center text-xl font-bold text-white"
                                    style={{
                                        background: `linear-gradient(135deg, #18181b, ${data.accentColor})`,
                                    }}
                                >
                                    {data.title}
                                </div>
                                <div className="space-y-1 p-3">
                                    <p className="truncate text-sm font-semibold">
                                        {data.title}
                                    </p>
                                    <p className="text-xs text-zinc-500">
                                        {data.siteName}
                                    </p>
                                </div>
                            </div>
                        </TabsContent>

                        {/* 4. WHATSAPP */}
                        <TabsContent value="whatsapp" className="pt-4">
                            <div
                                className={`max-w-sm rounded-xl p-3 ${
                                    isDarkFeed ? "bg-[#0b141a]" : "bg-[#e5ddd5]"
                                }`}
                            >
                                <div
                                    className={`overflow-hidden rounded-lg ${
                                        isDarkFeed
                                            ? "bg-[#202c33] text-white"
                                            : "bg-white text-zinc-900 shadow-sm"
                                    }`}
                                >
                                    <div
                                        className="flex aspect-[1.91/1] items-center justify-center px-4 text-center text-sm font-semibold text-white"
                                        style={{
                                            backgroundColor: data.accentColor,
                                        }}
                                    >
                                        {data.title}
                                    </div>
                                    <div className="space-y-0.5 p-2.5">
                                        <p className="truncate text-xs font-semibold">
                                            {data.title}
                                        </p>
                                        <p className="line-clamp-2 text-[11px] opacity-75">
                                            {data.description}
                                        </p>
                                        <p className="pt-1 text-[10px] opacity-50">
                                            {data.siteName}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        {/* 5. DISCORD */}
                        <TabsContent value="discord" className="pt-4">
                            <div
                                className={`max-w-md rounded-md p-4 ${
                                    isDarkFeed ? "bg-[#313338]" : "bg-zinc-100"
                                }`}
                            >
                                <div
                                    className={`rounded-r border-l-4 p-3 ${
                                        isDarkFeed
                                            ? "bg-[#2b2d31] text-zinc-100"
                                            : "bg-white text-zinc-900 shadow-sm"
                                    }`}
                                    style={{ borderColor: data.accentColor }}
                                >
                                    <p className="text-xs opacity-70">
                                        {data.siteName}
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#00a8fc]">
                                        {data.title}
                                    </p>
                                    <p className="mt-1 text-xs opacity-80">
                                        {data.description}
                                    </p>
                                    <div
                                        className="mt-3 flex aspect-[1.91/1] items-center justify-center rounded text-center text-sm font-semibold text-white"
                                        style={{
                                            background: `linear-gradient(135deg, #09090b, ${data.accentColor})`,
                                        }}
                                    >
                                        {data.title}
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        {/* 6. FAVICON GENERATOR */}
                        <TabsContent value="favicon" className="space-y-4 pt-4">
                            <Card className="grid grid-cols-1 gap-6 p-5 md:grid-cols-2">
                                <div className="space-y-3">
                                    <div className="space-y-1.5">
                                        <Label>
                                            Text / Emoji (max 3 chars)
                                        </Label>
                                        <Input
                                            maxLength={3}
                                            value={favText}
                                            onChange={(e) =>
                                                setFavText(e.target.value)
                                            }
                                            placeholder="AD or ⚡"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label>Background</Label>
                                            <Input
                                                type="color"
                                                value={favBg}
                                                onChange={(e) =>
                                                    setFavBg(e.target.value)
                                                }
                                                className="h-10 p-1"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Text Color</Label>
                                            <Input
                                                type="color"
                                                value={favColor}
                                                onChange={(e) =>
                                                    setFavColor(e.target.value)
                                                }
                                                className="h-10 p-1"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>
                                            Corner Radius ({favRadius}%)
                                        </Label>
                                        <input
                                            type="range"
                                            min={0}
                                            max={100}
                                            value={favRadius}
                                            onChange={(e) =>
                                                setFavRadius(
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="w-full"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>
                                            Font Size ({favFontSize}%)
                                        </Label>
                                        <input
                                            type="range"
                                            min={25}
                                            max={75}
                                            value={favFontSize}
                                            onChange={(e) =>
                                                setFavFontSize(
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="w-full"
                                        />
                                    </div>
                                    <Button
                                        onClick={downloadAllFavicons}
                                        className="w-full"
                                    >
                                        <Download className="mr-2 h-4 w-4" />{" "}
                                        Download All Sizes
                                    </Button>
                                </div>

                                {/* Live Preview Grid */}
                                <div className="flex flex-col justify-between gap-4">
                                    <div className="bg-muted/40 flex flex-wrap items-end gap-4 rounded-lg border p-4">
                                        {[64, 48, 32, 16].map((px) => (
                                            <div
                                                key={px}
                                                className="flex flex-col items-center gap-1"
                                            >
                                                <div
                                                    className="flex items-center justify-center font-bold select-none"
                                                    style={{
                                                        width: px,
                                                        height: px,
                                                        backgroundColor: favBg,
                                                        color: favColor,
                                                        borderRadius: `${favRadius / 2}%`,
                                                        fontSize: `${Math.round((favFontSize / 100) * px)}px`,
                                                    }}
                                                >
                                                    {favText}
                                                </div>
                                                <span className="text-muted-foreground text-[10px]">
                                                    {px}px
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="space-y-2">
                                        {FAVICON_SIZES.map((item) => (
                                            <div
                                                key={item.name}
                                                className="flex items-center justify-between rounded-md border px-3 py-2 text-xs"
                                            >
                                                <div>
                                                    <p className="font-medium">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-muted-foreground">
                                                        {item.label}
                                                    </p>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-7 text-xs"
                                                    onClick={() =>
                                                        downloadFavicon(
                                                            item.size,
                                                            item.name,
                                                        )
                                                    }
                                                >
                                                    <Download className="mr-1.5 h-3 w-3" />{" "}
                                                    PNG
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </Card>
                        </TabsContent>

                        {/* 7. CODE EXPORT */}
                        <TabsContent value="code" className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs font-semibold">
                                        Next.js App Router (layout.tsx /
                                        page.tsx)
                                    </Label>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() => handleCopyCode("next")}
                                    >
                                        {copied === "next" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        {copied === "next"
                                            ? "Copied"
                                            : "Copy Next.js"}
                                    </Button>
                                </div>
                                <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                                    <code>
                                        {generateNextMetadataCode(data)}
                                    </code>
                                </pre>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs font-semibold">
                                        Plain HTML &lt;head&gt; Tags (including
                                        Favicons)
                                    </Label>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() => handleCopyCode("html")}
                                    >
                                        {copied === "html" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        {copied === "html"
                                            ? "Copied"
                                            : "Copy HTML"}
                                    </Button>
                                </div>
                                <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                                    <code>{htmlMetaCode}</code>
                                </pre>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
