/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useState, useMemo, useRef } from "react";
import {
    Copy,
    Check,
    Download,
    Sparkles,
    AlignLeft,
    AlignCenter,
    RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type OgTemplate =
    | "minimal"
    | "gradient"
    | "split"
    | "terminal"
    | "grid"
    | "spotlight"
    | "editorial"
    | "browser";

type BgPattern = "none" | "dots" | "grid";

const TEMPLATES: { id: OgTemplate; label: string }[] = [
    { id: "minimal", label: "Minimal" },
    { id: "gradient", label: "Gradient" },
    { id: "split", label: "Split Bar" },
    { id: "terminal", label: "Terminal" },
    { id: "grid", label: "Grid Tech" },
    { id: "spotlight", label: "Spotlight" },
    { id: "editorial", label: "Editorial" },
    { id: "browser", label: "Browser" },
];

const ACCENT_PRESETS = [
    "#6366f1",
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#f43f5e",
    "#06b6d4",
    "#a855f7",
    "#71717a",
];

const BG_PRESETS = [
    {
        label: "Zinc Dark",
        bg: "#09090b",
        fg: "#fafafa",
        muted: "#a1a1aa",
        border: "#27272a",
    },
    {
        label: "Slate Dark",
        bg: "#0f172a",
        fg: "#f8fafc",
        muted: "#94a3b8",
        border: "#1e293b",
    },
    {
        label: "Pure Black",
        bg: "#000000",
        fg: "#ffffff",
        muted: "#a3a3a3",
        border: "#262626",
    },
    {
        label: "Clean White",
        bg: "#ffffff",
        fg: "#09090b",
        muted: "#52525b",
        border: "#e4e4e7",
    },
    {
        label: "Warm Cream",
        bg: "#fafaf9",
        fg: "#1c1917",
        muted: "#57534e",
        border: "#e7e5e4",
    },
];

export default function OgStudioPage() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    // Template & Layout
    const [template, setTemplate] = useState<OgTemplate>("spotlight");
    const [align, setAlign] = useState<"left" | "center">("left");
    const [pattern, setPattern] = useState<BgPattern>("dots");
    const [showBorder, setShowBorder] = useState(true);
    const [showFooter, setShowFooter] = useState(true);
    const [showTag, setShowTag] = useState(true);
    const [showAvatar, setShowAvatar] = useState(true);

    // Content
    const [badge, setBadge] = useState("CodeWithAjoyDas");
    const [tag, setTag] = useState("Engineering · Next.js");
    const [title, setTitle] = useState(
        "Ajoy Das — Full-Stack Software Developer",
    );
    const [subtitle, setSubtitle] = useState(
        "Building scalable web applications, developer tools, and open-source utilities.",
    );
    const [domain, setDomain] = useState("codewithajoydas.in");
    const [footerRight, setFooterRight] = useState("1200 × 630 OG");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [bgImageUrl, setBgImageUrl] = useState("");
    const [terminalCmd, setTerminalCmd] = useState(
        "npx create-next-app@latest",
    );

    // Colors & Typography
    const [bg, setBg] = useState("#09090b");
    const [fg, setFg] = useState("#fafafa");
    const [muted, setMuted] = useState("#a1a1aa");
    const [border, setBorder] = useState("#27272a");
    const [accent, setAccent] = useState("#6366f1");
    const [titleSize, setTitleSize] = useState(56);
    const [subtitleSize, setSubtitleSize] = useState(24);
    const [padding, setPadding] = useState(64);
    const [overlayOpacity, setOverlayOpacity] = useState(60);

    const [copied, setCopied] = useState(false);

    const resetAll = () => {
        setTemplate("spotlight");
        setAlign("left");
        setPattern("dots");
        setBg("#09090b");
        setFg("#fafafa");
        setMuted("#a1a1aa");
        setBorder("#27272a");
        setAccent("#6366f1");
        setTitleSize(56);
        setSubtitleSize(24);
        setPadding(64);
        setOverlayOpacity(60);
        setBgImageUrl("");
        setAvatarUrl("");
    };

    // Dynamic background style for live preview
    const backgroundCss = useMemo(() => {
        if (template === "gradient") {
            return `linear-gradient(135deg, ${bg} 0%, ${accent}44 100%)`;
        }
        if (template === "spotlight") {
            return `radial-gradient(circle at 80% 15%, ${accent}40 0%, ${bg} 55%)`;
        }
        return bg;
    }, [template, bg, accent]);

    const patternCss = useMemo(() => {
        if (pattern === "dots" || template === "grid") {
            if (template === "grid" || pattern === "grid") {
                return {
                    backgroundImage: `linear-gradient(to right, ${border}88 1px, transparent 1px), linear-gradient(to bottom, ${border}88 1px, transparent 1px)`,
                    backgroundSize: "40px 40px",
                };
            }
            return {
                backgroundImage: `radial-gradient(${muted}44 1.5px, transparent 1.5px)`,
                backgroundSize: "24px 24px",
            };
        }
        return {};
    }, [pattern, template, border, muted]);

    const nextjsOgCode = useMemo(() => {
        const safeTitle = title.replace(/"/g, '\\"');
        const safeSubtitle = subtitle.replace(/"/g, '\\"');
        const safeBadge = badge.replace(/"/g, '\\"');
        const safeTag = tag.replace(/"/g, '\\"');
        const safeDomain = domain.replace(/"/g, '\\"');
        const safeFooterRight = footerRight.replace(/"/g, '\\"');

        return `import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "${safeTitle}";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "${padding}px",
          background: "${backgroundCss}",
          color: "${fg}",
          fontFamily: "sans-serif",
          borderLeft: "${template === "split" ? `18px solid ${accent}` : "none"}",
          border: "${showBorder && template !== "split" ? `2px solid ${border}` : "none"}",
          textAlign: "${align}",
          alignItems: "${align === "center" ? "center" : "stretch"}",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            alignItems: "center",
            justifyContent: "${align === "center" ? "center" : "space-between"}",
            gap: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: 26, fontWeight: 700 }}>
            <div style={{ width: 18, height: 18, borderRadius: 999, background: "${accent}" }} />
            <span>${safeBadge}</span>
          </div>
          ${
              showTag && tag
                  ? `<div style={{ fontSize: 20, padding: "8px 18px", borderRadius: 999, border: "1px solid ${border}", color: "${muted}" }}>${safeTag}</div>`
                  : ""
          }
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "980px",
            alignItems: "${align === "center" ? "center" : "flex-start"}",
          }}
        >
          ${
              template === "terminal"
                  ? `<div style={{ fontSize: 20, fontFamily: "monospace", color: "${accent}" }}>$ ${terminalCmd.replace(/"/g, '\\"')}</div>`
                  : ""
          }
          <div style={{ fontSize: ${titleSize}, fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.025em" }}>
            ${safeTitle}
          </div>
          <div style={{ fontSize: ${subtitleSize}, color: "${muted}", lineHeight: 1.45 }}>
            ${safeSubtitle}
          </div>
        </div>

        ${
            showFooter
                ? `<div
          style={{
            display: "flex",
            width: "100%",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            color: "${muted}",
            borderTop: "1px solid ${border}",
            paddingTop: "22px",
          }}
        >
          <span>${safeDomain}</span>
          <span style={{ color: "${accent}", fontWeight: 600 }}>${safeFooterRight}</span>
        </div>`
                : ""
        }
      </div>
    ),
    { ...size },
  );
}`;
    }, [
        template,
        align,
        badge,
        tag,
        showTag,
        title,
        subtitle,
        domain,
        footerRight,
        showFooter,
        showBorder,
        accent,
        bg,
        fg,
        muted,
        border,
        titleSize,
        subtitleSize,
        padding,
        backgroundCss,
        terminalCmd,
    ]);

    const handleCopyCode = () => {
        navigator.clipboard.writeText(nextjsOgCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadPng = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = 1200;
        canvas.height = 630;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Background fill
        if (template === "gradient") {
            const grad = ctx.createLinearGradient(0, 0, 1200, 630);
            grad.addColorStop(0, bg);
            grad.addColorStop(1, `${accent}66`);
            ctx.fillStyle = grad;
        } else if (template === "spotlight") {
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, 1200, 630);
            const rad = ctx.createRadialGradient(960, 100, 40, 960, 100, 640);
            rad.addColorStop(0, `${accent}55`);
            rad.addColorStop(1, "transparent");
            ctx.fillStyle = rad;
        } else {
            ctx.fillStyle = bg;
        }
        ctx.fillRect(0, 0, 1200, 630);

        // Split bar
        if (template === "split") {
            ctx.fillStyle = accent;
            ctx.fillRect(0, 0, 18, 630);
        }

        // Border
        if (showBorder && template !== "split") {
            ctx.strokeStyle = border;
            ctx.lineWidth = 4;
            ctx.strokeRect(2, 2, 1196, 626);
        }

        // Grid or Dots pattern
        if (pattern === "grid" || template === "grid") {
            ctx.strokeStyle = `${border}66`;
            ctx.lineWidth = 1;
            for (let x = 0; x < 1200; x += 40) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, 630);
                ctx.stroke();
            }
            for (let y = 0; y < 630; y += 40) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(1200, y);
                ctx.stroke();
            }
        } else if (pattern === "dots") {
            ctx.fillStyle = `${muted}44`;
            for (let x = 24; x < 1200; x += 28) {
                for (let y = 24; y < 630; y += 28) {
                    ctx.beginPath();
                    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        const pad = padding;
        const isCenter = align === "center";
        ctx.textAlign = isCenter ? "center" : "left";
        const startX = isCenter ? 600 : pad;

        // Header badge
        if (isCenter) {
            ctx.fillStyle = fg;
            ctx.font = "bold 26px sans-serif";
            ctx.fillText(badge, 600, pad + 32);
        } else {
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(pad + 10, pad + 24, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = fg;
            ctx.font = "bold 26px sans-serif";
            ctx.fillText(badge, pad + 32, pad + 33);

            if (showTag && tag) {
                ctx.font = "20px sans-serif";
                const tw = ctx.measureText(tag).width;
                const px = 1200 - pad - tw - 32;
                ctx.strokeStyle = border;
                ctx.lineWidth = 2;
                ctx.strokeRect(px, pad + 2, tw + 32, 42);
                ctx.fillStyle = muted;
                ctx.fillText(tag, px + 16, pad + 30);
            }
        }

        // Wrap text helper
        const drawWrapped = (
            text: string,
            x: number,
            y: number,
            maxWidth: number,
            lineHeight: number,
            maxLines: number,
        ) => {
            const words = text.split(" ");
            let line = "";
            let currentY = y;
            let lines = 0;

            for (const word of words) {
                const testLine = line ? `${line} ${word}` : word;
                if (ctx.measureText(testLine).width > maxWidth && line) {
                    ctx.fillText(line, x, currentY);
                    line = word;
                    currentY += lineHeight;
                    lines++;
                    if (lines >= maxLines - 1) break;
                } else {
                    line = testLine;
                }
            }
            ctx.fillText(line, x, currentY);
            return currentY + lineHeight;
        };

        const maxTextWidth = 1200 - pad * 2 - (isCenter ? 80 : 40);

        // Terminal command
        const contentY = 235;
        if (template === "terminal") {
            ctx.fillStyle = accent;
            ctx.font = "22px monospace";
            ctx.fillText(`$ ${terminalCmd}`, startX, contentY - 38);
        }

        // Title
        ctx.fillStyle = fg;
        ctx.font = `bold ${titleSize}px sans-serif`;
        const afterTitleY = drawWrapped(
            title,
            startX,
            contentY,
            maxTextWidth,
            Math.round(titleSize * 1.18),
            3,
        );

        // Subtitle
        ctx.fillStyle = muted;
        ctx.font = `${subtitleSize}px sans-serif`;
        drawWrapped(
            subtitle,
            startX,
            afterTitleY + 14,
            maxTextWidth - 40,
            Math.round(subtitleSize * 1.45),
            2,
        );

        // Footer
        if (showFooter) {
            ctx.strokeStyle = border;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(pad, 630 - pad - 42);
            ctx.lineTo(1200 - pad, 630 - pad - 42);
            ctx.stroke();

            ctx.textAlign = "left";
            ctx.fillStyle = muted;
            ctx.font = "22px monospace";
            ctx.fillText(domain, pad, 630 - pad);

            ctx.textAlign = "right";
            ctx.fillStyle = accent;
            ctx.font = "bold 20px sans-serif";
            ctx.fillText(footerRight, 1200 - pad, 630 - pad);
        }

        const link = document.createElement("a");
        link.download = `og-${domain.replace(/[^a-z0-9]/gi, "-")}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
    };

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        OG Image Studio
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        8 developer templates with full color, typography,
                        layout, and pattern controls. Export PNG or copy{" "}
                        <code>opengraph-image.tsx</code>.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button variant="ghost" size="sm" onClick={resetAll}>
                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                        Reset
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadPng}
                    >
                        <Download className="mr-1.5 h-3.5 w-3.5" />
                        Download PNG
                    </Button>
                    <Button size="sm" onClick={handleCopyCode}>
                        {copied ? (
                            <Check className="mr-1.5 h-3.5 w-3.5" />
                        ) : (
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        {copied ? "Copied TSX" : "Copy TSX"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Full Editor Tabs */}
                <Card className="h-fit p-4 lg:col-span-4">
                    <Tabs defaultValue="content" className="space-y-4">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="content" className="text-xs">
                                Content
                            </TabsTrigger>
                            <TabsTrigger value="style" className="text-xs">
                                Style
                            </TabsTrigger>
                            <TabsTrigger value="layout" className="text-xs">
                                Layout
                            </TabsTrigger>
                        </TabsList>

                        {/* CONTENT TAB */}
                        <TabsContent value="content" className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Template (8 presets)
                                </Label>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {TEMPLATES.map((t) => (
                                        <Button
                                            key={t.id}
                                            type="button"
                                            size="sm"
                                            variant={
                                                template === t.id
                                                    ? "default"
                                                    : "outline"
                                            }
                                            className="h-7 text-[11px]"
                                            onClick={() => setTemplate(t.id)}
                                        >
                                            {t.label}
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Brand / Author
                                </Label>
                                <Input
                                    value={badge}
                                    onChange={(e) => setBadge(e.target.value)}
                                    className="h-8 text-xs"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs">Tag Pill</Label>
                                <Input
                                    value={tag}
                                    onChange={(e) => setTag(e.target.value)}
                                    className="h-8 text-xs"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs">Headline</Label>
                                <Textarea
                                    rows={2}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="text-xs"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs">Subtitle</Label>
                                <Textarea
                                    rows={2}
                                    value={subtitle}
                                    onChange={(e) =>
                                        setSubtitle(e.target.value)
                                    }
                                    className="text-xs"
                                />
                            </div>

                            {template === "terminal" && (
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Terminal Command
                                    </Label>
                                    <Input
                                        value={terminalCmd}
                                        onChange={(e) =>
                                            setTerminalCmd(e.target.value)
                                        }
                                        className="h-8 font-mono text-xs"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Footer Left
                                    </Label>
                                    <Input
                                        value={domain}
                                        onChange={(e) =>
                                            setDomain(e.target.value)
                                        }
                                        className="h-8 font-mono text-xs"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Footer Right
                                    </Label>
                                    <Input
                                        value={footerRight}
                                        onChange={(e) =>
                                            setFooterRight(e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Author Avatar URL (optional)
                                </Label>
                                <Input
                                    value={avatarUrl}
                                    onChange={(e) =>
                                        setAvatarUrl(e.target.value)
                                    }
                                    placeholder="https://.../avatar.png"
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                        </TabsContent>

                        {/* STYLE TAB */}
                        <TabsContent value="style" className="space-y-3.5">
                            <div className="space-y-1.5">
                                <Label className="text-xs">Theme Presets</Label>
                                <div className="flex flex-wrap gap-1.5">
                                    {BG_PRESETS.map((p) => (
                                        <Button
                                            key={p.label}
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="h-7 gap-1.5 px-2 text-[10px]"
                                            onClick={() => {
                                                setBg(p.bg);
                                                setFg(p.fg);
                                                setMuted(p.muted);
                                                setBorder(p.border);
                                            }}
                                        >
                                            <span
                                                className="h-2.5 w-2.5 rounded-full border"
                                                style={{
                                                    backgroundColor: p.bg,
                                                }}
                                            />
                                            {p.label}
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">Accent Color</Label>
                                <div className="flex flex-wrap items-center gap-2">
                                    {ACCENT_PRESETS.map((hex) => (
                                        <button
                                            key={hex}
                                            type="button"
                                            onClick={() => setAccent(hex)}
                                            className={`h-5 w-5 rounded-full border-2 ${
                                                accent === hex
                                                    ? "border-foreground scale-110"
                                                    : "border-transparent"
                                            }`}
                                            style={{ backgroundColor: hex }}
                                        />
                                    ))}
                                    <input
                                        type="color"
                                        value={accent}
                                        onChange={(e) =>
                                            setAccent(e.target.value)
                                        }
                                        className="h-6 w-8 cursor-pointer rounded border bg-transparent"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-[11px]">
                                        Background
                                    </Label>
                                    <div className="flex gap-1.5">
                                        <input
                                            type="color"
                                            value={bg}
                                            onChange={(e) =>
                                                setBg(e.target.value)
                                            }
                                            className="h-8 w-8 cursor-pointer rounded border"
                                        />
                                        <Input
                                            value={bg}
                                            onChange={(e) =>
                                                setBg(e.target.value)
                                            }
                                            className="h-8 font-mono text-[11px]"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">
                                        Text Color
                                    </Label>
                                    <div className="flex gap-1.5">
                                        <input
                                            type="color"
                                            value={fg}
                                            onChange={(e) =>
                                                setFg(e.target.value)
                                            }
                                            className="h-8 w-8 cursor-pointer rounded border"
                                        />
                                        <Input
                                            value={fg}
                                            onChange={(e) =>
                                                setFg(e.target.value)
                                            }
                                            className="h-8 font-mono text-[11px]"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">
                                        Muted Text
                                    </Label>
                                    <div className="flex gap-1.5">
                                        <input
                                            type="color"
                                            value={muted}
                                            onChange={(e) =>
                                                setMuted(e.target.value)
                                            }
                                            className="h-8 w-8 cursor-pointer rounded border"
                                        />
                                        <Input
                                            value={muted}
                                            onChange={(e) =>
                                                setMuted(e.target.value)
                                            }
                                            className="h-8 font-mono text-[11px]"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">
                                        Border
                                    </Label>
                                    <div className="flex gap-1.5">
                                        <input
                                            type="color"
                                            value={border}
                                            onChange={(e) =>
                                                setBorder(e.target.value)
                                            }
                                            className="h-8 w-8 cursor-pointer rounded border"
                                        />
                                        <Input
                                            value={border}
                                            onChange={(e) =>
                                                setBorder(e.target.value)
                                            }
                                            className="h-8 font-mono text-[11px]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Background Image URL (optional)
                                </Label>
                                <Input
                                    value={bgImageUrl}
                                    onChange={(e) =>
                                        setBgImageUrl(e.target.value)
                                    }
                                    placeholder="https://.../background.jpg"
                                    className="h-8 font-mono text-xs"
                                />
                            </div>

                            {bgImageUrl && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[11px]">
                                        <Label>Dark Overlay</Label>
                                        <span>{overlayOpacity}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min={0}
                                        max={95}
                                        value={overlayOpacity}
                                        onChange={(e) =>
                                            setOverlayOpacity(
                                                Number(e.target.value),
                                            )
                                        }
                                        className="w-full"
                                    />
                                </div>
                            )}

                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Background Pattern
                                </Label>
                                <div className="grid grid-cols-3 gap-1.5">
                                    {(
                                        ["none", "dots", "grid"] as BgPattern[]
                                    ).map((p) => (
                                        <Button
                                            key={p}
                                            type="button"
                                            size="sm"
                                            variant={
                                                pattern === p
                                                    ? "default"
                                                    : "outline"
                                            }
                                            className="h-7 text-xs capitalize"
                                            onClick={() => setPattern(p)}
                                        >
                                            {p}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </TabsContent>

                        {/* LAYOUT TAB */}
                        <TabsContent value="layout" className="space-y-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs">
                                    Text Alignment
                                </Label>
                                <div className="grid grid-cols-2 gap-1.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={
                                            align === "left"
                                                ? "default"
                                                : "outline"
                                        }
                                        className="h-8 text-xs"
                                        onClick={() => setAlign("left")}
                                    >
                                        <AlignLeft className="mr-1.5 h-3.5 w-3.5" />
                                        Left
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={
                                            align === "center"
                                                ? "default"
                                                : "outline"
                                        }
                                        className="h-8 text-xs"
                                        onClick={() => setAlign("center")}
                                    >
                                        <AlignCenter className="mr-1.5 h-3.5 w-3.5" />
                                        Center
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                    <Label>Headline Size</Label>
                                    <span className="font-mono">
                                        {titleSize}px
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min={36}
                                    max={78}
                                    value={titleSize}
                                    onChange={(e) =>
                                        setTitleSize(Number(e.target.value))
                                    }
                                    className="w-full"
                                />
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                    <Label>Subtitle Size</Label>
                                    <span className="font-mono">
                                        {subtitleSize}px
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min={16}
                                    max={36}
                                    value={subtitleSize}
                                    onChange={(e) =>
                                        setSubtitleSize(Number(e.target.value))
                                    }
                                    className="w-full"
                                />
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                    <Label>Canvas Padding</Label>
                                    <span className="font-mono">
                                        {padding}px
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min={32}
                                    max={96}
                                    value={padding}
                                    onChange={(e) =>
                                        setPadding(Number(e.target.value))
                                    }
                                    className="w-full"
                                />
                            </div>

                            <div className="space-y-2.5 border-t pt-3 text-xs">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="sw-tag">
                                        Show Tag Pill
                                    </Label>
                                    <Switch
                                        id="sw-tag"
                                        checked={showTag}
                                        onCheckedChange={setShowTag}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="sw-avatar">
                                        Show Avatar / Dot
                                    </Label>
                                    <Switch
                                        id="sw-avatar"
                                        checked={showAvatar}
                                        onCheckedChange={setShowAvatar}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="sw-footer">
                                        Show Footer Bar
                                    </Label>
                                    <Switch
                                        id="sw-footer"
                                        checked={showFooter}
                                        onCheckedChange={setShowFooter}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="sw-border">
                                        Show Outer Border
                                    </Label>
                                    <Switch
                                        id="sw-border"
                                        checked={showBorder}
                                        onCheckedChange={setShowBorder}
                                    />
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </Card>

                {/* Right: Live 1200×630 Preview + Code */}
                <div className="space-y-5 lg:col-span-8">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase">
                                <Sparkles className="h-3.5 w-3.5" />
                                Live Preview ({template})
                            </p>
                            <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                            >
                                1200 × 630 (1.91:1)
                            </Badge>
                        </div>

                        <div
                            className="relative flex aspect-1200/630 w-full flex-col justify-between overflow-hidden rounded-xl shadow-sm transition-all"
                            style={{
                                background: backgroundCss,
                                color: fg,
                                border:
                                    showBorder && template !== "split"
                                        ? `2px solid ${border}`
                                        : "none",
                                borderLeft:
                                    template === "split"
                                        ? `10px solid ${accent}`
                                        : undefined,
                                padding: `${Math.round(padding * 0.55)}px`,
                                textAlign: align,
                                alignItems:
                                    align === "center" ? "center" : "stretch",
                            }}
                        >
                            {/* Pattern layer */}
                            <div
                                className="pointer-events-none absolute inset-0"
                                style={patternCss}
                            />

                            {/* Optional Background Image */}
                            {bgImageUrl && (
                                <>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={bgImageUrl}
                                        alt=""
                                        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                                    />
                                    <div
                                        className="pointer-events-none absolute inset-0 bg-black"
                                        style={{
                                            opacity: overlayOpacity / 100,
                                        }}
                                    />
                                </>
                            )}

                            {/* Browser Window Top Dots */}
                            {template === "browser" && (
                                <div
                                    className="relative z-10 -mx-2 -mt-2 mb-3 flex items-center gap-1.5 border-b pb-2.5"
                                    style={{ borderColor: border }}
                                >
                                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/90" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/90" />
                                    <span
                                        className="ml-2 font-mono text-[10px] opacity-60"
                                        style={{ color: muted }}
                                    >
                                        https://{domain}
                                    </span>
                                </div>
                            )}

                            {/* Header Row */}
                            <div
                                className={`relative z-10 flex w-full items-center gap-3 ${
                                    align === "center"
                                        ? "justify-center"
                                        : "justify-between"
                                }`}
                            >
                                <div className="flex items-center gap-2 text-xs font-semibold sm:text-sm">
                                    {showAvatar &&
                                        (avatarUrl ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={avatarUrl}
                                                alt=""
                                                className="h-6 w-6 rounded-full border object-cover"
                                                style={{ borderColor: border }}
                                            />
                                        ) : (
                                            <span
                                                className="h-2.5 w-2.5 rounded-full"
                                                style={{
                                                    backgroundColor: accent,
                                                }}
                                            />
                                        ))}
                                    <span>{badge}</span>
                                </div>

                                {showTag && tag && align !== "center" && (
                                    <span
                                        className="rounded-full border px-2.5 py-0.5 text-[10px] sm:text-xs"
                                        style={{
                                            borderColor: border,
                                            color: muted,
                                        }}
                                    >
                                        {tag}
                                    </span>
                                )}
                            </div>

                            {/* Center Copy */}
                            <div
                                className={`relative z-10 flex max-w-2xl flex-col gap-2 sm:gap-3 ${
                                    align === "center"
                                        ? "items-center"
                                        : "items-start"
                                }`}
                            >
                                {template === "terminal" && (
                                    <p
                                        className="font-mono text-[10px] sm:text-xs"
                                        style={{ color: accent }}
                                    >
                                        $ {terminalCmd}
                                    </p>
                                )}

                                {template === "editorial" && (
                                    <div
                                        className="h-1 w-12 rounded-full"
                                        style={{ backgroundColor: accent }}
                                    />
                                )}

                                <h2
                                    className="leading-[1.12] font-bold tracking-tight"
                                    style={{
                                        fontSize: `${Math.round(titleSize * 0.56)}px`,
                                    }}
                                >
                                    {title || "Your Headline Here"}
                                </h2>

                                <p
                                    className="line-clamp-2 leading-relaxed"
                                    style={{
                                        color: muted,
                                        fontSize: `${Math.round(subtitleSize * 0.6)}px`,
                                    }}
                                >
                                    {subtitle}
                                </p>
                            </div>

                            {/* Footer */}
                            {showFooter ? (
                                <div
                                    className="relative z-10 flex w-full items-center justify-between border-t pt-3 font-mono text-[10px] sm:text-xs"
                                    style={{
                                        borderColor: border,
                                        color: muted,
                                    }}
                                >
                                    <span>{domain}</span>
                                    <span
                                        style={{ color: accent }}
                                        className="font-semibold"
                                    >
                                        {footerRight}
                                    </span>
                                </div>
                            ) : (
                                <div />
                            )}
                        </div>
                    </div>

                    <Tabs defaultValue="nextjs">
                        <TabsList>
                            <TabsTrigger value="nextjs" className="text-xs">
                                app/opengraph-image.tsx
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="nextjs">
                            <pre className="max-h-105 overflow-auto rounded-lg bg-zinc-950 p-4 text-xs leading-relaxed text-zinc-200">
                                <code>{nextjsOgCode}</code>
                            </pre>
                        </TabsContent>
                    </Tabs>

                    <canvas ref={canvasRef} className="hidden" />
                </div>
            </div>
        </div>
    );
}
