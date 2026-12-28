"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    AlertCircle,
    Check,
    Copy,
    Globe,
    Loader2,
    Package,
    Smartphone,
    Upload
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

export default function FaviconsPage() {
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>("");
    const [appName, setAppName] = useState("CodeWithAjoyDas");
    const [shortName, setShortName] = useState("CWAD");
    const [bgColor, setBgColor] = useState("#09090b");
    const [themeColor, setThemeColor] = useState("#09090b");
    const [padding, setPadding] = useState(14);
    const [transparent, setTransparent] = useState(false);

    const [loadingPack, setLoadingPack] = useState<
        "web" | "android" | "all" | null
    >(null);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState<"manifest" | "html" | "next" | null>(
        null,
    );

    const handleFileChange = (selected: File | null) => {
        if (!selected) return;
        setFile(selected);
        setError("");
        setPreviewUrl(URL.createObjectURL(selected));
    };

    const handleDownloadZip = async (pack: "web" | "android" | "all") => {
        if (!file) {
            setError("Upload a logo image first.");
            return;
        }

        setLoadingPack(pack);
        setError("");

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("pack", pack);
            formData.append("appName", appName);
            formData.append("shortName", shortName);
            formData.append("bgColor", bgColor);
            formData.append("themeColor", themeColor);
            formData.append("padding", String(padding));
            formData.append("transparent", String(transparent));

            const res = await fetch("/api/generate-favicons", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) {
                const json = await res.json().catch(() => ({}));
                setError(json.error || "Failed to generate ZIP.");
                return;
            }

            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            const slug =
                appName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "icons";
            a.download = `${slug}-${pack}-icons.zip`;
            a.click();
            URL.revokeObjectURL(url);
        } catch {
            setError("Network error while generating icons.");
        } finally {
            setLoadingPack(null);
        }
    };

    const manifestJson = useMemo(
        () =>
            JSON.stringify(
                {
                    name: appName,
                    short_name: shortName,
                    start_url: "/",
                    display: "standalone",
                    background_color: bgColor,
                    theme_color: themeColor,
                    icons: [
                        {
                            src: "/icon-192.png",
                            sizes: "192x192",
                            type: "image/png",
                        },
                        {
                            src: "/icon-512.png",
                            sizes: "512x512",
                            type: "image/png",
                        },
                        {
                            src: "/icon-512-maskable.png",
                            sizes: "512x512",
                            type: "image/png",
                            purpose: "maskable",
                        },
                    ],
                },
                null,
                2,
            ),
        [appName, shortName, bgColor, themeColor],
    );

    const htmlTags = `<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<meta name="theme-color" content="${themeColor}" />`;

    const nextjsMeta = `import type { Metadata } from "next";

export const metadata: Metadata = {
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};`;

    const handleCopy = (type: "manifest" | "html" | "next") => {
        const code =
            type === "manifest"
                ? manifestJson
                : type === "html"
                  ? htmlTags
                  : nextjsMeta;
        navigator.clipboard.writeText(code);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const IconPreview = ({
        sizeClass,
        roundedClass,
        label,
    }: {
        sizeClass: string;
        roundedClass: string;
        label: string;
    }) => (
        <div className="flex flex-col items-center gap-2">
            <div
                className={`flex items-center justify-center overflow-hidden border shadow-sm ${sizeClass} ${roundedClass}`}
                style={{
                    backgroundColor: transparent ? "transparent" : bgColor,
                    padding: `${padding * 0.45}%`,
                }}
            >
                {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={previewUrl}
                        alt={label}
                        className="h-full w-full object-contain"
                    />
                ) : (
                    <span className="text-muted-foreground text-xs font-semibold">
                        {shortName.slice(0, 2).toUpperCase()}
                    </span>
                )}
            </div>
            <span className="text-muted-foreground text-[11px]">{label}</span>
        </div>
    );

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Favicon & Android Icon Generator
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Upload your logo to generate Web, PWA, Apple Touch,
                        Android <code className="text-xs">mipmap-*</code> icons,
                        and <code className="text-xs">site.webmanifest</code> as
                        downloadable ZIP packages.
                    </p>
                </div>
                <Button
                    size="sm"
                    disabled={!file || loadingPack !== null}
                    onClick={() => handleDownloadZip("all")}
                >
                    {loadingPack === "all" ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <Package className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    Download All (ZIP)
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Upload & Settings */}
                <Card className="h-fit space-y-4 p-5 lg:col-span-5">
                    {/* Upload Dropzone */}
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            handleFileChange(e.dataTransfer.files?.[0] || null);
                        }}
                        className="hover:bg-muted/50 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-center transition-colors"
                    >
                        <Upload className="text-muted-foreground h-6 w-6" />
                        <div className="space-y-0.5">
                            <p className="text-sm font-medium">
                                {file ? file.name : "Upload custom logo image"}
                            </p>
                            <p className="text-muted-foreground text-xs">
                                PNG, JPG, WebP, or SVG · 512×512+ recommended
                            </p>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            className="hidden"
                            onChange={(e) =>
                                handleFileChange(e.target.files?.[0] || null)
                            }
                        />
                    </div>

                    {error && (
                        <p className="text-destructive flex items-center gap-1.5 text-xs">
                            <AlertCircle className="h-3.5 w-3.5" /> {error}
                        </p>
                    )}

                    {/* Manifest Inputs */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <Label className="text-xs">App Name</Label>
                            <Input
                                value={appName}
                                onChange={(e) => setAppName(e.target.value)}
                                className="h-8 text-xs"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Short Name</Label>
                            <Input
                                value={shortName}
                                onChange={(e) => setShortName(e.target.value)}
                                className="h-8 text-xs"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Background Color</Label>
                            <div className="flex gap-1.5">
                                <input
                                    type="color"
                                    value={bgColor}
                                    onChange={(e) => setBgColor(e.target.value)}
                                    className="h-8 w-8 cursor-pointer rounded border"
                                />
                                <Input
                                    value={bgColor}
                                    onChange={(e) => setBgColor(e.target.value)}
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Theme Color</Label>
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
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                            <Label>Icon Padding</Label>
                            <span className="font-mono">{padding}%</span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={30}
                            value={padding}
                            onChange={(e) => setPadding(Number(e.target.value))}
                            className="w-full"
                        />
                    </div>

                    <div className="flex items-center justify-between border-t pt-3">
                        <Label htmlFor="transparent-bg" className="text-xs">
                            Transparent background (Web/PWA)
                        </Label>
                        <Switch
                            id="transparent-bg"
                            checked={transparent}
                            onCheckedChange={setTransparent}
                        />
                    </div>

                    {/* Dedicated ZIP Downloads */}
                    <div className="grid grid-cols-1 gap-2 border-t pt-3 sm:grid-cols-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={!file || loadingPack !== null}
                            onClick={() => handleDownloadZip("web")}
                        >
                            {loadingPack === "web" ? (
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                            ) : (
                                <Globe className="mr-1.5 h-3.5 w-3.5" />
                            )}
                            Web + PWA ZIP
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={!file || loadingPack !== null}
                            onClick={() => handleDownloadZip("android")}
                        >
                            {loadingPack === "android" ? (
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                            ) : (
                                <Smartphone className="mr-1.5 h-3.5 w-3.5" />
                            )}
                            Android Icons ZIP
                        </Button>
                    </div>
                </Card>

                {/* Right: Live Previews & Manifest Snippets */}
                <div className="space-y-5 lg:col-span-7">
                    {/* Icon Previews */}
                    <Card className="space-y-5 p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold">
                                Live Icon Previews
                            </h2>
                            <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                            >
                                Sharp Server Resizing
                            </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                            {/* eslint-disable-next-line react-hooks/static-components */}
                            <IconPreview
                                sizeClass="h-12 w-12"
                                roundedClass="rounded-md"
                                label="Favicon (32px)"
                            />
                            {/* eslint-disable-next-line react-hooks/static-components */}
                            <IconPreview
                                sizeClass="h-16 w-16"
                                roundedClass="rounded-2xl"
                                label="Apple (180px)"
                            />
                            {/* eslint-disable-next-line react-hooks/static-components */}
                            <IconPreview
                                sizeClass="h-16 w-16"
                                roundedClass="rounded-full"
                                label="Android Round"
                            />
                            {/* eslint-disable-next-line react-hooks/static-components */}
                            <IconPreview
                                sizeClass="h-16 w-16"
                                roundedClass="rounded-xl"
                                label="PWA Maskable"
                            />
                        </div>

                        <div className="text-muted-foreground flex flex-wrap gap-2 border-t pt-3 text-[11px]">
                            <Badge variant="secondary">mipmap-mdpi (48)</Badge>
                            <Badge variant="secondary">mipmap-hdpi (72)</Badge>
                            <Badge variant="secondary">mipmap-xhdpi (96)</Badge>
                            <Badge variant="secondary">
                                mipmap-xxhdpi (144)
                            </Badge>
                            <Badge variant="secondary">
                                mipmap-xxxhdpi (192)
                            </Badge>
                            <Badge variant="secondary">
                                playstore-icon (512)
                            </Badge>
                        </div>
                    </Card>

                    {/* Code Tabs */}
                    <Tabs defaultValue="manifest">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <TabsList>
                                <TabsTrigger
                                    value="manifest"
                                    className="text-xs"
                                >
                                    site.webmanifest
                                </TabsTrigger>
                                <TabsTrigger value="html" className="text-xs">
                                    HTML Tags
                                </TabsTrigger>
                                <TabsTrigger value="next" className="text-xs">
                                    Next.js Metadata
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        <TabsContent
                            value="manifest"
                            className="space-y-2 pt-2"
                        >
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs"
                                    onClick={() => handleCopy("manifest")}
                                >
                                    {copied === "manifest" ? (
                                        <Check className="mr-1.5 h-3 w-3" />
                                    ) : (
                                        <Copy className="mr-1.5 h-3 w-3" />
                                    )}
                                    Copy Manifest
                                </Button>
                            </div>
                            <pre className="overflow-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                                <code>{manifestJson}</code>
                            </pre>
                        </TabsContent>

                        <TabsContent value="html" className="space-y-2 pt-2">
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs"
                                    onClick={() => handleCopy("html")}
                                >
                                    {copied === "html" ? (
                                        <Check className="mr-1.5 h-3 w-3" />
                                    ) : (
                                        <Copy className="mr-1.5 h-3 w-3" />
                                    )}
                                    Copy HTML
                                </Button>
                            </div>
                            <pre className="overflow-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                                <code>{htmlTags}</code>
                            </pre>
                        </TabsContent>

                        <TabsContent value="next" className="space-y-2 pt-2">
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs"
                                    onClick={() => handleCopy("next")}
                                >
                                    {copied === "next" ? (
                                        <Check className="mr-1.5 h-3 w-3" />
                                    ) : (
                                        <Copy className="mr-1.5 h-3 w-3" />
                                    )}
                                    Copy Next.js
                                </Button>
                            </div>
                            <pre className="overflow-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                                <code>{nextjsMeta}</code>
                            </pre>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
