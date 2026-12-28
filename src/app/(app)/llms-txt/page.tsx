"use client";

import { useState, useMemo } from "react";
import {
    Bot,
    Copy,
    Check,
    Download,
    Plus,
    Trash2,
    Globe,
    Loader2,
    AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface LlmsLink {
    label: string;
    url: string;
    description: string;
}

interface LlmsSection {
    id: string;
    heading: string;
    links: LlmsLink[];
}

export default function LlmsTxtPage() {
    const [crawlUrl, setCrawlUrl] = useState("");
    const [crawling, setCrawling] = useState(false);
    const [crawlError, setCrawlError] = useState("");

    // Core header fields (follows the llms.txt spec)
    const [siteName, setSiteName] = useState("CodeWithAjoyDas");
    const [summary, setSummary] = useState(
        "Personal portfolio, full-stack projects, JavaScript Browser API tutorials, and open-source developer tools by Ajoy Das.",
    );
    const [notes, setNotes] = useState(
        "Built with Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui. Use the links below as primary references.",
    );

    // Editable sections
    const [sections, setSections] = useState<LlmsSection[]>([
        {
            id: "core",
            heading: "Core Pages",
            links: [
                {
                    label: "Home",
                    url: "https://codewithajoydas.in",
                    description:
                        "Overview of projects, skills, and developer profile.",
                },
                {
                    label: "Articles",
                    url: "https://codewithajoydas.in/articles",
                    description:
                        "In-depth guides on JavaScript, Next.js, and web APIs.",
                },
            ],
        },
        {
            id: "tools",
            heading: "Tools & Lab",
            links: [
                {
                    label: "Skills",
                    url: "https://codewithajoydas.in/skills",
                    description:
                        "Full technical stack and engineering capabilities.",
                },
                {
                    label: "Open Source",
                    url: "https://codewithajoydas.in/open-source",
                    description:
                        "CLI packages, libraries, and public GitHub repositories.",
                },
            ],
        },
    ]);

    const [copied, setCopied] = useState<"txt" | "route" | null>(null);

    const handleAutoPopulate = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleaned = crawlUrl.trim();
        if (!cleaned) return;
        const normalized = cleaned.startsWith("http")
            ? cleaned
            : `https://${cleaned}`;

        setCrawling(true);
        setCrawlError("");
        try {
            const res = await fetch("/api/crawl-geo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: normalized, maxPages: 30 }),
            });
            const json = await res.json();
            if (!res.ok) {
                setCrawlError(json.error || "Could not crawl website.");
                return;
            }

            const origin = json.origin || new URL(normalized).origin;
            setSiteName(new URL(origin).hostname);

            const pages: {
                url: string;
                path: string;
                extractedMeta?: { title?: string; description?: string };
            }[] = json.pages || [];

            if (pages.length > 0) {
                const discoveredLinks: LlmsLink[] = pages.map((p) => ({
                    label: p.extractedMeta?.title || p.path || "/",
                    url: p.url,
                    description: p.extractedMeta?.description || "",
                }));

                setSections([
                    {
                        id: "discovered",
                        heading: "Pages",
                        links: discoveredLinks,
                    },
                ]);
            }
        } catch {
            setCrawlError("Network error while crawling site.");
        } finally {
            setCrawling(false);
        }
    };

    const addSection = () => {
        setSections((prev) => [
            ...prev,
            {
                id: `sec-${Date.now()}`,
                heading: "Optional",
                links: [{ label: "", url: "", description: "" }],
            },
        ]);
    };

    const removeSection = (sectionId: string) => {
        setSections((prev) => prev.filter((s) => s.id !== sectionId));
    };

    const updateHeading = (sectionId: string, heading: string) => {
        setSections((prev) =>
            prev.map((s) => (s.id === sectionId ? { ...s, heading } : s)),
        );
    };

    const addLink = (sectionId: string) => {
        setSections((prev) =>
            prev.map((s) =>
                s.id === sectionId
                    ? {
                          ...s,
                          links: [
                              ...s.links,
                              { label: "", url: "", description: "" },
                          ],
                      }
                    : s,
            ),
        );
    };

    const removeLink = (sectionId: string, index: number) => {
        setSections((prev) =>
            prev.map((s) =>
                s.id === sectionId
                    ? { ...s, links: s.links.filter((_, i) => i !== index) }
                    : s,
            ),
        );
    };

    const updateLink = (
        sectionId: string,
        index: number,
        field: keyof LlmsLink,
        value: string,
    ) => {
        setSections((prev) =>
            prev.map((s) =>
                s.id === sectionId
                    ? {
                          ...s,
                          links: s.links.map((lnk, i) =>
                              i === index ? { ...lnk, [field]: value } : lnk,
                          ),
                      }
                    : s,
            ),
        );
    };

    // Generate spec-compliant llms.txt markdown
    const llmsTxtContent = useMemo(() => {
        const lines: string[] = [];
        lines.push(`# ${siteName.trim() || "Website"}`);
        lines.push("");

        if (summary.trim()) {
            lines.push(`> ${summary.trim()}`);
            lines.push("");
        }

        if (notes.trim()) {
            lines.push(notes.trim());
            lines.push("");
        }

        for (const section of sections) {
            const validLinks = section.links.filter(
                (l) => l.label.trim() && l.url.trim(),
            );
            if (validLinks.length === 0) continue;

            lines.push(`## ${section.heading.trim() || "Links"}`);
            lines.push("");
            for (const link of validLinks) {
                const desc = link.description.trim()
                    ? `: ${link.description.trim()}`
                    : "";
                lines.push(
                    `- [${link.label.trim()}](${link.url.trim()})${desc}`,
                );
            }
            lines.push("");
        }

        return lines.join("\n").trim() + "\n";
    }, [siteName, summary, notes, sections]);

    const nextRouteCode = useMemo(
        () => `// src/app/llms.txt/route.ts
import { NextResponse } from "next/server";

const content = ${JSON.stringify(llmsTxtContent)};

export async function GET() {
  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}`,
        [llmsTxtContent],
    );

    const handleCopy = (type: "txt" | "route") => {
        navigator.clipboard.writeText(
            type === "txt" ? llmsTxtContent : nextRouteCode,
        );
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const handleDownload = () => {
        const blob = new Blob([llmsTxtContent], {
            type: "text/plain;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "llms.txt";
        a.click();
        URL.revokeObjectURL(url);
    };

    const totalLinks = sections.reduce(
        (sum, s) =>
            sum + s.links.filter((l) => l.label.trim() && l.url.trim()).length,
        0,
    );

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header + Auto-Fill Crawl Bar */}
            <div className="space-y-4 border-b pb-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div className="space-y-1">
                        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                            <Bot className="h-6 w-6" />
                            AI / llms.txt Generator
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            Create a clean{" "}
                            <code className="text-xs">public/llms.txt</code>{" "}
                            file so AI assistants and GEO crawlers can
                            accurately understand and cite your site.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopy("txt")}
                        >
                            {copied === "txt" ? (
                                <Check className="mr-1.5 h-3.5 w-3.5" />
                            ) : (
                                <Copy className="mr-1.5 h-3.5 w-3.5" />
                            )}
                            {copied === "txt" ? "Copied" : "Copy llms.txt"}
                        </Button>
                        <Button size="sm" onClick={handleDownload}>
                            <Download className="mr-1.5 h-3.5 w-3.5" />
                            Download llms.txt
                        </Button>
                    </div>
                </div>

                <form
                    onSubmit={handleAutoPopulate}
                    className="flex max-w-2xl gap-2"
                >
                    <div className="relative flex-1">
                        <Globe className="text-muted-foreground absolute top-2.5 left-3 h-4 w-4" />
                        <Input
                            value={crawlUrl}
                            onChange={(e) => setCrawlUrl(e.target.value)}
                            placeholder="https://codewithajoydas.in — auto-import pages via crawler"
                            className="pl-9 font-mono text-sm"
                        />
                    </div>
                    <Button
                        type="submit"
                        variant="secondary"
                        disabled={crawling}
                    >
                        {crawling ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Importing...
                            </>
                        ) : (
                            "Auto-Fill"
                        )}
                    </Button>
                </form>

                {crawlError && (
                    <p className="text-destructive flex items-center gap-1.5 text-xs">
                        <AlertCircle className="h-3.5 w-3.5" /> {crawlError}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Editor */}
                <div className="space-y-4 lg:col-span-6">
                    <Card className="space-y-3 p-4">
                        <h2 className="text-xs font-semibold tracking-wider uppercase">
                            Site Summary (H1 + Blockquote)
                        </h2>
                        <div className="space-y-1.5">
                            <Label className="text-xs">
                                Site / Project Name
                            </Label>
                            <Input
                                value={siteName}
                                onChange={(e) => setSiteName(e.target.value)}
                                placeholder="CodeWithAjoyDas"
                                className="h-8 text-xs"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">
                                One-line Summary (&gt; blockquote)
                            </Label>
                            <Textarea
                                rows={2}
                                value={summary}
                                onChange={(e) => setSummary(e.target.value)}
                                placeholder="Short description of what your website offers..."
                                className="text-xs"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">
                                Additional Context (optional)
                            </Label>
                            <Textarea
                                rows={2}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Helpful notes for AI systems..."
                                className="text-xs"
                            />
                        </div>
                    </Card>

                    {/* Sections */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                                Markdown Sections ({sections.length})
                            </span>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 px-2.5 text-xs"
                                onClick={addSection}
                            >
                                <Plus className="mr-1 h-3 w-3" />
                                Add Section
                            </Button>
                        </div>

                        {sections.map((section) => (
                            <Card key={section.id} className="space-y-3 p-4">
                                <div className="flex items-center gap-2">
                                    <Input
                                        value={section.heading}
                                        onChange={(e) =>
                                            updateHeading(
                                                section.id,
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Section heading (e.g. Docs, Articles)"
                                        className="h-8 text-xs font-semibold"
                                    />
                                    {sections.length > 1 && (
                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="ghost"
                                            className="h-8 w-8 shrink-0"
                                            onClick={() =>
                                                removeSection(section.id)
                                            }
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    )}
                                </div>

                                <div className="space-y-2.5">
                                    {section.links.map((link, idx) => (
                                        <div
                                            key={idx}
                                            className="space-y-1.5 rounded-md border p-2.5"
                                        >
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    value={link.label}
                                                    onChange={(e) =>
                                                        updateLink(
                                                            section.id,
                                                            idx,
                                                            "label",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Page title"
                                                    className="h-7 text-xs"
                                                />
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-7 w-7 shrink-0"
                                                    onClick={() =>
                                                        removeLink(
                                                            section.id,
                                                            idx,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                            <Input
                                                value={link.url}
                                                onChange={(e) =>
                                                    updateLink(
                                                        section.id,
                                                        idx,
                                                        "url",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="https://domain.com/page"
                                                className="h-7 font-mono text-[11px]"
                                            />
                                            <Input
                                                value={link.description}
                                                onChange={(e) =>
                                                    updateLink(
                                                        section.id,
                                                        idx,
                                                        "description",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Short description (optional)"
                                                className="h-7 text-[11px]"
                                            />
                                        </div>
                                    ))}
                                </div>

                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 w-full text-xs"
                                    onClick={() => addLink(section.id)}
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Add Link to {section.heading || "Section"}
                                </Button>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Right: Sticky Output */}
                <div className="lg:col-span-6">
                    <div className="sticky top-6 space-y-3">
                        <Tabs defaultValue="txt">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <TabsList>
                                    <TabsTrigger
                                        value="txt"
                                        className="text-xs"
                                    >
                                        public/llms.txt
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="route"
                                        className="text-xs"
                                    >
                                        Next.js Route
                                    </TabsTrigger>
                                </TabsList>
                                <div className="flex items-center gap-2">
                                    <Badge
                                        variant="secondary"
                                        className="font-mono text-[10px]"
                                    >
                                        {totalLinks} links
                                    </Badge>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() => handleCopy("route")}
                                    >
                                        {copied === "route" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy Route
                                    </Button>
                                </div>
                            </div>

                            <TabsContent value="txt" className="pt-2">
                                <pre className="max-h-[72vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-zinc-200">
                                    <code>{llmsTxtContent}</code>
                                </pre>
                            </TabsContent>

                            <TabsContent value="route" className="pt-2">
                                <pre className="max-h-[72vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
                                    <code>{nextRouteCode}</code>
                                </pre>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}
