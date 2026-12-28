"use client";

import { useState, useMemo } from "react";
import {
    ArrowLeftRight,
    Plus,
    Trash2,
    Copy,
    Check,
    Download,
    RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type StatusCode = 301 | 302 | 307 | 308;

interface RedirectRule {
    id: string;
    source: string;
    destination: string;
    status: StatusCode;
}

const DEFAULT_RULES: RedirectRule[] = [
    {
        id: "r-1",
        source: "/blog/:slug",
        destination: "/articles/:slug",
        status: 301,
    },
    {
        id: "r-2",
        source: "/old-home",
        destination: "/",
        status: 308,
    },
];

export default function RedirectsPage() {
    const [domain, setDomain] = useState("codewithajoydas.in");
    const [rules, setRules] = useState<RedirectRule[]>(DEFAULT_RULES);
    const [copied, setCopied] = useState<string | null>(null);

    const addRule = () => {
        setRules((prev) => [
            ...prev,
            {
                id: `r-${Date.now()}`,
                source: "/old-path",
                destination: "/new-path",
                status: 301,
            },
        ]);
    };

    const removeRule = (id: string) => {
        setRules((prev) => prev.filter((r) => r.id !== id));
    };

    const updateRule = (
        id: string,
        field: keyof RedirectRule,
        value: string | number,
    ) => {
        setRules((prev) =>
            prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
        );
    };

    const addPreset = (preset: "blog" | "docs" | "github" | "trailing") => {
        if (preset === "blog") {
            setRules((prev) => [
                ...prev,
                {
                    id: `r-${Date.now()}`,
                    source: "/posts/:slug",
                    destination: "/articles/:slug",
                    status: 301,
                },
            ]);
        } else if (preset === "docs") {
            setRules((prev) => [
                ...prev,
                {
                    id: `r-${Date.now()}`,
                    source: "/docs",
                    destination: "/articles",
                    status: 302,
                },
            ]);
        } else if (preset === "github") {
            setRules((prev) => [
                ...prev,
                {
                    id: `r-${Date.now()}`,
                    source: "/github",
                    destination: "https://github.com/Codewithajoydas",
                    status: 307,
                },
            ]);
        } else {
            setRules((prev) => [
                ...prev,
                {
                    id: `r-${Date.now()}`,
                    source: "/projects/:slug/",
                    destination: "/projects/:slug",
                    status: 308,
                },
            ]);
        }
    };

    const validRules = useMemo(
        () => rules.filter((r) => r.source.trim() && r.destination.trim()),
        [rules],
    );

    // 1. Next.js next.config.ts
    const nextConfigOutput = useMemo(() => {
        const items = validRules
            .map(
                (r) => `      {
        source: "${r.source.trim()}",
        destination: "${r.destination.trim()}",
        permanent: ${r.status === 301 || r.status === 308},
      }`,
            )
            .join(",\n");

        return `// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
${items}
    ];
  },
};

export default nextConfig;`;
    }, [validRules]);

    // 2. vercel.json
    const vercelJsonOutput = useMemo(() => {
        const obj = {
            redirects: validRules.map((r) => ({
                source: r.source.trim(),
                destination: r.destination.trim(),
                statusCode: r.status,
            })),
        };
        return JSON.stringify(obj, null, 2);
    }, [validRules]);

    // 3. Netlify / Cloudflare Pages _redirects
    const netlifyOutput = useMemo(() => {
        const header = `# _redirects (Netlify / Cloudflare Pages)\n# Format: /source  /destination  status`;
        const lines = validRules.map(
            (r) => `${r.source.trim()}  ${r.destination.trim()}  ${r.status}`,
        );
        return [header, ...lines].join("\n");
    }, [validRules]);

    // 4. Apache .htaccess
    const htaccessOutput = useMemo(() => {
        const host =
            domain.replace(/^https?:\/\//, "").replace(/\/+$/, "") ||
            "example.com";
        const lines = [
            `# Apache .htaccess Redirects`,
            `RewriteEngine On`,
            ``,
            `# Force HTTPS`,
            `RewriteCond %{HTTPS} off`,
            `RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]`,
            ``,
            `# Force non-www (${host})`,
            `RewriteCond %{HTTP_HOST} ^www\\.${host.replace(/\./g, "\\.")}$ [NC]`,
            `RewriteRule ^(.*)$ https://${host}/$1 [L,R=301]`,
            ``,
            `# Custom rules`,
            ...validRules.map((r) => {
                const src = r.source.trim().replace(/^\/+/, "");
                const dest = r.destination.trim();
                return `Redirect ${r.status} /${src} ${dest}`;
            }),
        ];
        return lines.join("\n");
    }, [validRules, domain]);

    const handleCopy = (key: string, content: string) => {
        navigator.clipboard.writeText(content);
        setCopied(key);
        setTimeout(() => setCopied(null), 2000);
    };

    const handleDownload = (filename: string, content: string) => {
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
                <div className="space-y-1">
                    <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                        <ArrowLeftRight className="h-6 w-6" />
                        Redirect Rules Generator
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Build 301/302/307/308 redirect rules and export for{" "}
                        <code className="text-xs">next.config.ts</code>,{" "}
                        <code className="text-xs">vercel.json</code>, Netlify{" "}
                        <code className="text-xs">_redirects</code>, or Apache{" "}
                        <code className="text-xs">.htaccess</code>.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setRules(DEFAULT_RULES)}
                    >
                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                        Reset
                    </Button>
                    <Button size="sm" onClick={addRule}>
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        Add Rule
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Rule Builder */}
                <div className="space-y-4 lg:col-span-6">
                    <Card className="space-y-3 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <Label className="text-xs font-semibold tracking-wider uppercase">
                                Quick Presets
                            </Label>
                            <Badge
                                variant="secondary"
                                className="font-mono text-[10px]"
                            >
                                {validRules.length} rules
                            </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => addPreset("blog")}
                            >
                                + /posts/:slug → /articles/:slug
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => addPreset("github")}
                            >
                                + /github → External
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => addPreset("trailing")}
                            >
                                + Strip Trailing Slash
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => addPreset("docs")}
                            >
                                + /docs → /articles
                            </Button>
                        </div>

                        <div className="space-y-1 pt-1">
                            <Label className="text-xs">
                                Primary Domain (for .htaccess)
                            </Label>
                            <Input
                                value={domain}
                                onChange={(e) => setDomain(e.target.value)}
                                placeholder="codewithajoydas.in"
                                className="h-8 font-mono text-xs"
                            />
                        </div>
                    </Card>

                    <div className="space-y-2.5">
                        {rules.map((rule) => (
                            <Card key={rule.id} className="space-y-2.5 p-3.5">
                                <div className="flex items-center justify-between gap-2">
                                    <select
                                        value={rule.status}
                                        onChange={(e) =>
                                            updateRule(
                                                rule.id,
                                                "status",
                                                Number(e.target.value),
                                            )
                                        }
                                        className="border-input bg-background h-7 rounded-md border px-2 font-mono text-xs"
                                    >
                                        <option value={301}>
                                            301 Permanent
                                        </option>
                                        <option value={308}>
                                            308 Permanent (strict)
                                        </option>
                                        <option value={302}>
                                            302 Temporary
                                        </option>
                                        <option value={307}>
                                            307 Temporary (strict)
                                        </option>
                                    </select>
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7"
                                        onClick={() => removeRule(rule.id)}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label className="text-[11px]">
                                            Source Path
                                        </Label>
                                        <Input
                                            value={rule.source}
                                            onChange={(e) =>
                                                updateRule(
                                                    rule.id,
                                                    "source",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="/old-path"
                                            className="h-8 font-mono text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-[11px]">
                                            Destination Path / URL
                                        </Label>
                                        <Input
                                            value={rule.destination}
                                            onChange={(e) =>
                                                updateRule(
                                                    rule.id,
                                                    "destination",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="/new-path"
                                            className="h-8 font-mono text-xs"
                                        />
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Right: Code Output Tabs */}
                <div className="lg:col-span-6">
                    <div className="sticky top-6 space-y-3">
                        <Tabs defaultValue="next">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="next" className="text-xs">
                                    next.config.ts
                                </TabsTrigger>
                                <TabsTrigger value="vercel" className="text-xs">
                                    vercel.json
                                </TabsTrigger>
                                <TabsTrigger
                                    value="netlify"
                                    className="text-xs"
                                >
                                    _redirects
                                </TabsTrigger>
                                <TabsTrigger value="apache" className="text-xs">
                                    .htaccess
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent
                                value="next"
                                className="space-y-2 pt-2"
                            >
                                <div className="flex justify-end gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleCopy("next", nextConfigOutput)
                                        }
                                    >
                                        {copied === "next" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy
                                    </Button>
                                </div>
                                <pre className="max-h-[65vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                    <code>{nextConfigOutput}</code>
                                </pre>
                            </TabsContent>

                            <TabsContent
                                value="vercel"
                                className="space-y-2 pt-2"
                            >
                                <div className="flex justify-end gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleDownload(
                                                "vercel.json",
                                                vercelJsonOutput,
                                            )
                                        }
                                    >
                                        <Download className="mr-1.5 h-3 w-3" />
                                        Download
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleCopy(
                                                "vercel",
                                                vercelJsonOutput,
                                            )
                                        }
                                    >
                                        {copied === "vercel" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy
                                    </Button>
                                </div>
                                <pre className="max-h-[65vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                    <code>{vercelJsonOutput}</code>
                                </pre>
                            </TabsContent>

                            <TabsContent
                                value="netlify"
                                className="space-y-2 pt-2"
                            >
                                <div className="flex justify-end gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleDownload(
                                                "_redirects",
                                                netlifyOutput,
                                            )
                                        }
                                    >
                                        <Download className="mr-1.5 h-3 w-3" />
                                        Download
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleCopy("netlify", netlifyOutput)
                                        }
                                    >
                                        {copied === "netlify" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy
                                    </Button>
                                </div>
                                <pre className="max-h-[65vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                    <code>{netlifyOutput}</code>
                                </pre>
                            </TabsContent>

                            <TabsContent
                                value="apache"
                                className="space-y-2 pt-2"
                            >
                                <div className="flex justify-end gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleDownload(
                                                ".htaccess",
                                                htaccessOutput,
                                            )
                                        }
                                    >
                                        <Download className="mr-1.5 h-3 w-3" />
                                        Download
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            handleCopy("apache", htaccessOutput)
                                        }
                                    >
                                        {copied === "apache" ? (
                                            <Check className="mr-1.5 h-3 w-3" />
                                        ) : (
                                            <Copy className="mr-1.5 h-3 w-3" />
                                        )}
                                        Copy
                                    </Button>
                                </div>
                                <pre className="max-h-[65vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                    <code>{htaccessOutput}</code>
                                </pre>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}
