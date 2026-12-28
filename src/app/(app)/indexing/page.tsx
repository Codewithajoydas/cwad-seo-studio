"use client";

import { useState, useMemo } from "react";
import {
    Send,
    KeyRound,
    Copy,
    Check,
    Download,
    Globe,
    Loader2,
    AlertCircle,
    CheckCircle2,
    RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function generateKey() {
    const bytes = new Uint8Array(16);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
        crypto.getRandomValues(bytes);
        return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
            "",
        );
    }
    return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

interface SubmitResult {
    ok: boolean;
    status?: number;
    submitted?: number;
    message: string;
    timestamp: string;
}

export default function IndexingPage() {
    const [siteUrl, setSiteUrl] = useState("https://codewithajoydas.in");
    const [apiKey, setApiKey] = useState("cwad9f8e7d6c5b4a32109876543210ab");
    const [customKeyLocation, setCustomKeyLocation] = useState("");
    const [urlText, setUrlText] = useState(
        [
            "https://codewithajoydas.in",
            "https://codewithajoydas.in/articles",
            "https://codewithajoydas.in/skills",
        ].join("\n"),
    );

    const [crawling, setCrawling] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [results, setResults] = useState<SubmitResult[]>([]);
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

    const host = useMemo(() => {
        try {
            return new URL(origin).hostname;
        } catch {
            return "codewithajoydas.in";
        }
    }, [origin]);

    const keyLocation = customKeyLocation.trim() || `${origin}/${apiKey}.txt`;

    const urlList = useMemo(
        () =>
            urlText
                .split("\n")
                .map((line) => line.trim())
                .filter(
                    (line) =>
                        line.startsWith("http://") ||
                        line.startsWith("https://"),
                ),
        [urlText],
    );

    const handleLoadFromCrawler = async () => {
        const normalized = siteUrl.startsWith("http")
            ? siteUrl.trim()
            : `https://${siteUrl.trim()}`;

        setCrawling(true);
        setError("");
        try {
            const res = await fetch("/api/crawl-geo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: normalized, maxPages: 100 }),
            });
            const json = await res.json();
            if (!res.ok) {
                setError(json.error || "Could not crawl routes.");
                return;
            }

            const pages: { url: string }[] = json.pages || [];
            if (pages.length === 0) {
                setError("No routes discovered on that site.");
                return;
            }
            setUrlText(pages.map((p) => p.url).join("\n"));
        } catch {
            setError("Network error while fetching routes.");
        } finally {
            setCrawling(false);
        }
    };

    const handleSubmitIndexNow = async () => {
        if (!apiKey.trim()) {
            setError("Generate or enter an IndexNow API key first.");
            return;
        }
        if (urlList.length === 0) {
            setError("Add at least one valid https:// URL.");
            return;
        }

        setSubmitting(true);
        setError("");
        try {
            const res = await fetch("/api/indexnow", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    host,
                    key: apiKey.trim(),
                    keyLocation,
                    urlList,
                }),
            });
            const json = await res.json();

            setResults((prev) => [
                {
                    ok: Boolean(json.ok),
                    status: json.status || res.status,
                    submitted: json.submitted ?? urlList.length,
                    message: json.message || json.error || `HTTP ${res.status}`,
                    timestamp: new Date().toLocaleTimeString(),
                },
                ...prev,
            ]);
        } catch {
            setError("Network error while submitting to IndexNow.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDownloadKeyFile = () => {
        const blob = new Blob([apiKey.trim()], {
            type: "text/plain;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${apiKey.trim()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const curlSnippet = useMemo(
        () => `curl -X POST "https://api.indexnow.org/indexnow" \\
  -H "Content-Type: application/json; charset=utf-8" \\
  -d '${JSON.stringify(
      {
          host,
          key: apiKey,
          keyLocation,
          urlList: urlList.slice(0, 5),
      },
      null,
      2,
  )}'`,
        [host, apiKey, keyLocation, urlList],
    );

    const nextHelperSnippet = `// Submit URLs to IndexNow from any Next.js Server Action or Route Handler
export async function submitToIndexNow(urls: string[]) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: "${host}",
      key: "${apiKey}",
      keyLocation: "${keyLocation}",
      urlList: urls,
    }),
  });
  return { ok: res.ok, status: res.status };
}`;

    const handleCopy = (key: string, text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(key);
        setTimeout(() => setCopied(null), 2000);
    };

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
                <div className="space-y-1">
                    <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                        <Send className="h-6 w-6" />
                        Indexing & IndexNow
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Instantly ping Bing, Yandex, and IndexNow-supported
                        engines whenever you publish or update routes on your
                        site.
                    </p>
                </div>
                <Button
                    size="sm"
                    disabled={submitting || urlList.length === 0}
                    onClick={handleSubmitIndexNow}
                >
                    {submitting ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <Send className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    Submit {urlList.length} URL{urlList.length === 1 ? "" : "s"}
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Configuration & URL Queue */}
                <div className="space-y-4 lg:col-span-6">
                    <Card className="space-y-4 p-4">
                        <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                            <KeyRound className="h-3.5 w-3.5" />
                            IndexNow Key & Host Setup
                        </h2>

                        <div className="space-y-1.5">
                            <Label className="text-xs">Site Origin URL</Label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Globe className="text-muted-foreground absolute top-2.5 left-3 h-3.5 w-3.5" />
                                    <Input
                                        value={siteUrl}
                                        onChange={(e) =>
                                            setSiteUrl(e.target.value)
                                        }
                                        placeholder="https://codewithajoydas.in"
                                        className="h-8 pl-8 font-mono text-xs"
                                    />
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    className="h-8 text-xs"
                                    disabled={crawling}
                                    onClick={handleLoadFromCrawler}
                                >
                                    {crawling ? (
                                        <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                                    ) : null}
                                    Auto-Load URLs
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs">IndexNow API Key</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    className="h-8 font-mono text-xs"
                                />
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="outline"
                                    className="h-8 w-8 shrink-0"
                                    title="Generate new key"
                                    onClick={() => setApiKey(generateKey())}
                                >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-8 shrink-0 text-xs"
                                    onClick={handleDownloadKeyFile}
                                >
                                    <Download className="mr-1.5 h-3 w-3" />
                                    .txt
                                </Button>
                            </div>
                            <p className="text-muted-foreground text-[11px]">
                                Place the downloaded file in{" "}
                                <code className="text-[10px]">
                                    public/{apiKey}.txt
                                </code>{" "}
                                so it resolves at{" "}
                                <code className="text-[10px]">
                                    {keyLocation}
                                </code>
                                .
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs">
                                Key Location Override (optional)
                            </Label>
                            <Input
                                value={customKeyLocation}
                                onChange={(e) =>
                                    setCustomKeyLocation(e.target.value)
                                }
                                placeholder={`${origin}/${apiKey}.txt`}
                                className="h-8 font-mono text-xs"
                            />
                        </div>
                    </Card>

                    <Card className="space-y-3 p-4">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs font-semibold tracking-wider uppercase">
                                URLs to Submit (one per line)
                            </Label>
                            <Badge
                                variant="secondary"
                                className="font-mono text-[10px]"
                            >
                                {urlList.length} valid
                            </Badge>
                        </div>

                        <Textarea
                            rows={8}
                            value={urlText}
                            onChange={(e) => setUrlText(e.target.value)}
                            placeholder="https://codewithajoydas.in/articles/my-post"
                            className="font-mono text-xs leading-relaxed"
                        />

                        {error && (
                            <p className="text-destructive flex items-center gap-1.5 text-xs">
                                <AlertCircle className="h-3.5 w-3.5" /> {error}
                            </p>
                        )}
                    </Card>
                </div>

                {/* Right: Logs & Code Snippets */}
                <div className="space-y-5 lg:col-span-6">
                    {/* Submission Log */}
                    <Card className="space-y-3 p-4">
                        <h2 className="text-xs font-semibold tracking-wider uppercase">
                            Submission Log
                        </h2>
                        {results.length === 0 ? (
                            <p className="text-muted-foreground py-6 text-center text-xs">
                                No submissions yet. Click{" "}
                                <strong>Submit URLs</strong> to ping IndexNow.
                            </p>
                        ) : (
                            <div className="max-h-56 space-y-2 overflow-y-auto">
                                {results.map((r, i) => (
                                    <div
                                        key={i}
                                        className="flex items-start justify-between gap-3 rounded-md border p-2.5 text-xs"
                                    >
                                        <div className="flex items-start gap-2">
                                            {r.ok ? (
                                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                                            ) : (
                                                <AlertCircle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
                                            )}
                                            <div>
                                                <p className="font-medium">
                                                    HTTP {r.status} ·{" "}
                                                    {r.submitted} URL(s)
                                                </p>
                                                <p className="text-muted-foreground text-[11px]">
                                                    {r.message}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-muted-foreground shrink-0 font-mono text-[10px]">
                                            {r.timestamp}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>

                    {/* Code Tabs */}
                    <Tabs defaultValue="curl">
                        <TabsList>
                            <TabsTrigger value="curl" className="text-xs">
                                cURL
                            </TabsTrigger>
                            <TabsTrigger value="nextjs" className="text-xs">
                                Next.js Helper
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="curl" className="space-y-2 pt-2">
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs"
                                    onClick={() =>
                                        handleCopy("curl", curlSnippet)
                                    }
                                >
                                    {copied === "curl" ? (
                                        <Check className="mr-1.5 h-3 w-3" />
                                    ) : (
                                        <Copy className="mr-1.5 h-3 w-3" />
                                    )}
                                    Copy cURL
                                </Button>
                            </div>
                            <pre className="max-h-72 overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                <code>{curlSnippet}</code>
                            </pre>
                        </TabsContent>

                        <TabsContent value="nextjs" className="space-y-2 pt-2">
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs"
                                    onClick={() =>
                                        handleCopy("nextjs", nextHelperSnippet)
                                    }
                                >
                                    {copied === "nextjs" ? (
                                        <Check className="mr-1.5 h-3 w-3" />
                                    ) : (
                                        <Copy className="mr-1.5 h-3 w-3" />
                                    )}
                                    Copy Helper
                                </Button>
                            </div>
                            <pre className="max-h-72 overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                                <code>{nextHelperSnippet}</code>
                            </pre>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
