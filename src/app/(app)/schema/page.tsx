"use client";

import { useState, useMemo } from "react";
import { Braces, Copy, Check, Plus, Trash2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GOOGLE_SCHEMA_GALLERY, buildJsonLdGraph } from "@/lib/schema-gallery";

interface FaqItem {
    q: string;
    a: string;
}

export default function SchemaGeneratorPage() {
    // Global page context shared across schemas
    const [url, setUrl] = useState("https://codewithajoydas.in");
    const [siteName, setSiteName] = useState("CodeWithAjoyDas");
    const [title, setTitle] = useState(
        "Ajoy Das — Full-Stack Software Developer",
    );
    const [description, setDescription] = useState(
        "Full-stack web apps, developer tools, technical guides, and open-source utilities.",
    );
    const [image, setImage] = useState(
        "https://codewithajoydas.in/opengraph-image",
    );
    const [date, setDate] = useState("2026-12-28");
    const [ratingValue, setRatingValue] = useState("4.9");
    const [reviewCount, setReviewCount] = useState("128");
    const [price, setPrice] = useState("0");

    // FAQ items (used when FAQPage is selected)
    const [faqs, setFaqs] = useState<FaqItem[]>([
        {
            q: "What services does CodeWithAjoyDas offer?",
            a: "Custom websites, full-stack web applications, developer tools, and IT consulting.",
        },
    ]);

    // Selected schema types + per-schema custom fields
    const [selectedIds, setSelectedIds] = useState<string[]>([
        "website",
        "organization",
        "breadcrumb",
    ]);
    const [customValues, setCustomValues] = useState<
        Record<string, Record<string, string>>
    >({});
    const [copied, setCopied] = useState<"html" | "nextjs" | null>(null);

    const origin = useMemo(() => {
        try {
            const cleaned = url.startsWith("http") ? url : `https://${url}`;
            return new URL(cleaned).origin;
        } catch {
            return "https://codewithajoydas.in";
        }
    }, [url]);

    const toggleSchema = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id],
        );
    };

    const updateField = (schemaId: string, key: string, value: string) => {
        setCustomValues((prev) => ({
            ...prev,
            [schemaId]: {
                ...(prev[schemaId] || {}),
                [key]: value,
            },
        }));
    };

    const updateFaq = (index: number, field: "q" | "a", value: string) => {
        setFaqs((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item,
            ),
        );
    };

    const addFaq = () => setFaqs((prev) => [...prev, { q: "", a: "" }]);
    const removeFaq = (index: number) =>
        setFaqs((prev) => prev.filter((_, i) => i !== index));

    const htmlJsonLd = useMemo(
        () =>
            buildJsonLdGraph(selectedIds, {
                url,
                origin,
                siteName,
                title,
                description,
                image,
                date,
                ratingValue,
                reviewCount,
                price,
                faqs: faqs.filter((f) => f.q.trim() && f.a.trim()),
                customValues,
            }),
        [
            selectedIds,
            url,
            origin,
            siteName,
            title,
            description,
            image,
            date,
            ratingValue,
            reviewCount,
            price,
            faqs,
            customValues,
        ],
    );

    // Extract raw JSON inside the <script> tag for the Next.js snippet
    const rawJson = useMemo(
        () =>
            htmlJsonLd
                .replace(/^<script type="application\/ld\+json">\n?/, "")
                .replace(/\n?<\/script>$/, ""),
        [htmlJsonLd],
    );

    const nextjsSnippet = `const jsonLd = ${rawJson};

export function JsonLdScript() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}`;

    const handleCopy = (type: "html" | "nextjs") => {
        navigator.clipboard.writeText(
            type === "html" ? htmlJsonLd : nextjsSnippet,
        );
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const activePresets = GOOGLE_SCHEMA_GALLERY.filter((p) =>
        selectedIds.includes(p.id),
    );

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        JSON-LD Schema Generator
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Build Google-compliant structured data graphs for rich
                        search results and copy ready-to-paste HTML or Next.js
                        code.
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
                    <Button size="sm" onClick={() => handleCopy("nextjs")}>
                        {copied === "nextjs" ? (
                            <Check className="mr-1.5 h-3.5 w-3.5" />
                        ) : (
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        {copied === "nextjs"
                            ? "Copied Next.js"
                            : "Copy Next.js"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Schema Picker & Forms */}
                <div className="space-y-4 lg:col-span-6">
                    {/* Schema Picker */}
                    <Card className="space-y-3 p-4">
                        <div className="flex items-center justify-between">
                            <Label className="flex items-center gap-1.5 text-xs font-semibold">
                                <Braces className="h-3.5 w-3.5" />
                                Select Schema Types ({selectedIds.length}/
                                {GOOGLE_SCHEMA_GALLERY.length})
                            </Label>
                            <div className="flex gap-1.5">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={() =>
                                        setSelectedIds(
                                            GOOGLE_SCHEMA_GALLERY.map(
                                                (s) => s.id,
                                            ),
                                        )
                                    }
                                >
                                    Select All
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => setSelectedIds(["website"])}
                                >
                                    <RotateCcw className="mr-1 h-3 w-3" />
                                    Reset
                                </Button>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {GOOGLE_SCHEMA_GALLERY.map((preset) => {
                                const active = selectedIds.includes(preset.id);
                                return (
                                    <Button
                                        key={preset.id}
                                        type="button"
                                        size="sm"
                                        variant={active ? "default" : "outline"}
                                        className="h-7 px-2.5 text-xs"
                                        onClick={() => toggleSchema(preset.id)}
                                    >
                                        {preset.label}
                                    </Button>
                                );
                            })}
                        </div>
                    </Card>

                    {/* Shared Global Context */}
                    <Card className="space-y-3 p-4">
                        <h2 className="text-xs font-semibold tracking-wider uppercase">
                            Shared Page Details
                        </h2>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-xs">Page URL</Label>
                                <Input
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Site / Brand Name
                                </Label>
                                <Input
                                    value={siteName}
                                    onChange={(e) =>
                                        setSiteName(e.target.value)
                                    }
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1 sm:col-span-2">
                                <Label className="text-xs">
                                    Title / Headline
                                </Label>
                                <Input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1 sm:col-span-2">
                                <Label className="text-xs">Description</Label>
                                <Textarea
                                    rows={2}
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    className="text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Cover / OG Image URL
                                </Label>
                                <Input
                                    value={image}
                                    onChange={(e) => setImage(e.target.value)}
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Date (YYYY-MM-DD)
                                </Label>
                                <Input
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="h-8 text-xs"
                                />
                            </div>
                        </div>

                        {(selectedIds.includes("software") ||
                            selectedIds.includes("product")) && (
                            <div className="grid grid-cols-3 gap-2 border-t pt-3">
                                <div className="space-y-1">
                                    <Label className="text-[11px]">
                                        Rating
                                    </Label>
                                    <Input
                                        value={ratingValue}
                                        onChange={(e) =>
                                            setRatingValue(e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">
                                        Reviews
                                    </Label>
                                    <Input
                                        value={reviewCount}
                                        onChange={(e) =>
                                            setReviewCount(e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">Price</Label>
                                    <Input
                                        value={price}
                                        onChange={(e) =>
                                            setPrice(e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Dynamic Per-Schema Forms */}
                    {activePresets.map((preset) => {
                        if (preset.id === "faq") {
                            return (
                                <Card key={preset.id} className="space-y-3 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold">
                                            FAQPage Items
                                        </span>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="h-7 px-2 text-xs"
                                            onClick={addFaq}
                                        >
                                            <Plus className="mr-1 h-3 w-3" />{" "}
                                            Add Question
                                        </Button>
                                    </div>
                                    <div className="space-y-2.5">
                                        {faqs.map((item, idx) => (
                                            <div
                                                key={idx}
                                                className="space-y-1.5 rounded-md border p-2.5"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        value={item.q}
                                                        onChange={(e) =>
                                                            updateFaq(
                                                                idx,
                                                                "q",
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={`Question ${idx + 1}`}
                                                        className="h-8 text-xs"
                                                    />
                                                    {faqs.length > 1 && (
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="ghost"
                                                            className="h-8 w-8 shrink-0"
                                                            onClick={() =>
                                                                removeFaq(idx)
                                                            }
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                    )}
                                                </div>
                                                <Textarea
                                                    rows={2}
                                                    value={item.a}
                                                    onChange={(e) =>
                                                        updateFaq(
                                                            idx,
                                                            "a",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Answer..."
                                                    className="text-xs"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                            );
                        }

                        if (preset.fields.length === 0) return null;

                        return (
                            <Card key={preset.id} className="space-y-3 p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold">
                                        {preset.label} Details
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="text-[10px]"
                                    >
                                        {preset.category}
                                    </Badge>
                                </div>
                                {preset.fields.map((field) => {
                                    const val =
                                        customValues[preset.id]?.[field.key] ??
                                        "";
                                    return (
                                        <div
                                            key={field.key}
                                            className="space-y-1"
                                        >
                                            <Label className="text-[11px]">
                                                {field.label}
                                            </Label>
                                            {field.type === "textarea" ? (
                                                <Textarea
                                                    rows={2}
                                                    value={val}
                                                    onChange={(e) =>
                                                        updateField(
                                                            preset.id,
                                                            field.key,
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder={
                                                        field.placeholder
                                                    }
                                                    className="text-xs"
                                                />
                                            ) : (
                                                <Input
                                                    value={val}
                                                    onChange={(e) =>
                                                        updateField(
                                                            preset.id,
                                                            field.key,
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder={
                                                        field.placeholder
                                                    }
                                                    className="h-8 text-xs"
                                                />
                                            )}
                                            {field.helper && (
                                                <p className="text-muted-foreground text-[10px]">
                                                    {field.helper}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </Card>
                        );
                    })}
                </div>

                {/* Right: Sticky Code Output */}
                <div className="lg:col-span-6">
                    <div className="sticky top-6 space-y-3">
                        <Tabs defaultValue="html">
                            <div className="flex items-center justify-between">
                                <TabsList>
                                    <TabsTrigger
                                        value="html"
                                        className="text-xs"
                                    >
                                        HTML &lt;script&gt;
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="nextjs"
                                        className="text-xs"
                                    >
                                        Next.js Component
                                    </TabsTrigger>
                                </TabsList>
                                <Badge
                                    variant="secondary"
                                    className="font-mono text-[10px]"
                                >
                                    @graph: {selectedIds.length}
                                </Badge>
                            </div>

                            <TabsContent value="html" className="pt-2">
                                <pre className="max-h-[75vh] overflow-auto rounded-lg bg-zinc-950 p-4 text-xs leading-relaxed text-zinc-200">
                                    <code>{htmlJsonLd}</code>
                                </pre>
                            </TabsContent>

                            <TabsContent value="nextjs" className="pt-2">
                                <pre className="max-h-[75vh] overflow-auto rounded-lg bg-zinc-950 p-4 text-xs leading-relaxed text-zinc-200">
                                    <code>{nextjsSnippet}</code>
                                </pre>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}
