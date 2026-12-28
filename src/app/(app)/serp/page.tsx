"use client";

import { useState, useMemo } from "react";
import {
  Monitor,
  Smartphone,
  Sun,
  Moon,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  MoreVertical,
  Globe,
  Loader2,
  Star,
  ChevronDown,
  AlertCircle,
  Braces,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GOOGLE_SCHEMA_GALLERY,
  buildJsonLdGraph,
} from "@/lib/schema-gallery";

const TITLE_MAX = 60;
const DESC_MAX_DESKTOP = 160;
const DESC_MAX_MOBILE = 120;

function formatBreadcrumb(rawUrl: string): {
  origin: string;
  host: string;
  crumbs: string;
} {
  try {
    const cleaned = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;
    const parsed = new URL(cleaned);
    const segments = parsed.pathname.split("/").filter(Boolean).slice(0, 3);
    const crumbs =
      segments.length > 0
        ? `${parsed.hostname} › ${segments.join(" › ")}`
        : parsed.hostname;
    return { origin: parsed.origin, host: parsed.hostname, crumbs };
  } catch {
    return {
      origin: "https://example.com",
      host: "example.com",
      crumbs: rawUrl || "example.com",
    };
  }
}

function truncateText(text: string, max: number) {
  if (text.length <= max) return text;
  const sliced = text.slice(0, max);
  const lastSpace = sliced.lastIndexOf(" ");
  return (
    (lastSpace > max - 15 ? sliced.slice(0, lastSpace) : sliced).trim() + " ..."
  );
}

function highlightKeywords(text: string, query: string) {
  const words = query
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return text;

  const regex = new RegExp(`(${words.join("|")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

export default function SerpSimulatorPage() {
  // Fetch bar state
  const [fetchUrl, setFetchUrl] = useState("");
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState("");

  // Core SERP state
  const [url, setUrl] = useState(
    "https://codewithajoydas.in/articles/localstorage-guide",
  );
  const [siteName, setSiteName] = useState("CodeWithAjoyDas");
  const [title, setTitle] = useState(
    "Mastering Browser LocalStorage API | Ajoy Das",
  );
  const [description, setDescription] = useState(
    "Learn JSON handling, cross-tab sync, storage limits, and XSS safety with a persistent Dark Mode example in JavaScript.",
  );
  const [faviconUrl, setFaviconUrl] = useState("");
  const [query, setQuery] = useState("localStorage JavaScript");
  const [dateStamp, setDateStamp] = useState("Dec 28, 2026");
  const [showDate, setShowDate] = useState(true);

  // Structured data / Rich snippet state
  const [showRating, setShowRating] = useState(false);
  const [ratingValue, setRatingValue] = useState("4.9");
  const [reviewCount, setReviewCount] = useState("128");
  const [priceLabel, setPriceLabel] = useState("Free");

  const [showFaq, setShowFaq] = useState(false);
  const [faq1Q, setFaq1Q] = useState(
    "What is the storage limit of localStorage?",
  );
  const [faq1A, setFaq1A] = useState(
    "Most modern browsers allow around 5MB per origin.",
  );
  const [faq2Q, setFaq2Q] = useState(
    "Is localStorage safe for storing tokens?",
  );
  const [faq2A, setFaq2A] = useState(
    "No, prefer HttpOnly cookies to prevent XSS attacks.",
  );

  // Selected Google JSON-LD gallery schemas + per-schema user input values
  const [selectedSchemas, setSelectedSchemas] = useState<string[]>([
    "website",
    "breadcrumb",
    "course",
  ]);
  const [schemaValues, setSchemaValues] = useState<
    Record<string, Record<string, string>>
  >({});

  const updateSchemaField = (schemaId: string, key: string, value: string) => {
    setSchemaValues((prev) => ({
      ...prev,
      [schemaId]: {
        ...(prev[schemaId] || {}),
        [key]: value,
      },
    }));
  };

  const toggleSchema = (id: string) => {
    setSelectedSchemas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const addAllSchemas = () => {
    setSelectedSchemas(GOOGLE_SCHEMA_GALLERY.map((s) => s.id));
  };

  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [darkSerp, setDarkSerp] = useState(false);
  const [copied, setCopied] = useState<"meta" | "jsonld" | null>(null);

  const { host, origin, crumbs } = useMemo(() => formatBreadcrumb(url), [url]);

  const handleFetchUrl = async (e: React.FormEvent) => {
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
        setFetchError(json.error || "Could not fetch page metadata.");
        return;
      }

      setUrl(json.url || normalized);
      setSiteName(json.siteName || new URL(normalized).hostname);
      if (json.title) setTitle(json.title);
      if (json.description) setDescription(json.description);
      setFaviconUrl(
        `https://www.google.com/s2/favicons?domain=${new URL(normalized).hostname}&sz=64`,
      );
    } catch {
      setFetchError("Network error while fetching URL.");
    } finally {
      setFetching(false);
    }
  };

  const titleStatus =
    title.length === 0
      ? "empty"
      : title.length < 30
        ? "short"
        : title.length <= TITLE_MAX
          ? "good"
          : "long";

  const activeDescMax =
    device === "desktop" ? DESC_MAX_DESKTOP : DESC_MAX_MOBILE;
  const descStatus =
    description.length === 0
      ? "empty"
      : description.length < 70
        ? "short"
        : description.length <= activeDescMax
          ? "good"
          : "long";

  const displayTitle = truncateText(title || "Page Title", TITLE_MAX);
  const displayDesc = truncateText(
    description ||
      "Add a meta description to preview how Google renders your snippet.",
    activeDescMax,
  );

  const snippetCode = `<title>${title}</title>
<meta name="description" content="${description}" />
<link rel="canonical" href="${url}" />`;

  const jsonLdObject = useMemo(
    () =>
      buildJsonLdGraph(selectedSchemas, {
        url,
        origin,
        siteName: siteName || host,
        title,
        description,
        date: dateStamp,
        ratingValue,
        reviewCount,
        price: priceLabel,
        faqs: [
          { q: faq1Q, a: faq1A },
          { q: faq2Q, a: faq2A },
        ].filter((item) => item.q.trim() && item.a.trim()),
        customValues: schemaValues,
      }),
    [
      selectedSchemas,
      schemaValues,
      url,
      origin,
      siteName,
      host,
      title,
      description,
      dateStamp,
      ratingValue,
      reviewCount,
      priceLabel,
      faq1Q,
      faq1A,
      faq2Q,
      faq2A,
    ],
  );

  const handleCopy = (type: "meta" | "jsonld") => {
    navigator.clipboard.writeText(type === "meta" ? snippetCode : jsonLdObject);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const activePresetsWithFields = GOOGLE_SCHEMA_GALLERY.filter(
    (p) => selectedSchemas.includes(p.id) && p.fields.length > 0,
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header + Live URL Fetch Bar */}
      <div className="space-y-4 border-b pb-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              Google SERP Simulator
            </h1>
            <p className="text-muted-foreground text-sm">
              Paste any URL to fetch live metadata, preview Google desktop &
              mobile results with rich snippets, and copy JSON-LD schema.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => handleCopy("meta")}>
            {copied === "meta" ? (
              <Check className="mr-1.5 h-3.5 w-3.5" />
            ) : (
              <Copy className="mr-1.5 h-3.5 w-3.5" />
            )}
            {copied === "meta" ? "Copied Tags" : "Copy Meta Tags"}
          </Button>
        </div>

        <form onSubmit={handleFetchUrl} className="flex max-w-2xl gap-2">
          <div className="relative flex-1">
            <Globe className="text-muted-foreground absolute top-2.5 left-3 h-4 w-4" />
            <Input
              value={fetchUrl}
              onChange={(e) => setFetchUrl(e.target.value)}
              placeholder="https://codewithajoydas.in — paste a link to preview in Google"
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
              "Fetch Preview"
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
        {/* Left: Controls */}
        <Card className="p-5 lg:col-span-5">
          <Tabs defaultValue="schema" className="space-y-4">
            <TabsList className="w-full">
              <TabsTrigger value="basic" className="flex-1 text-xs">
                SERP Meta
              </TabsTrigger>
              <TabsTrigger value="schema" className="flex-1 text-xs">
                Rich Snippets
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="serp-title" className="text-xs">
                    Title Tag
                  </Label>
                  <Badge
                    variant={
                      titleStatus === "good"
                        ? "secondary"
                        : titleStatus === "long" || titleStatus === "empty"
                          ? "destructive"
                          : "outline"
                    }
                    className="font-mono text-[10px]"
                  >
                    {title.length}/{TITLE_MAX}
                  </Badge>
                </div>
                <Input
                  id="serp-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                {titleStatus === "long" && (
                  <p className="text-destructive flex items-center gap-1 text-[11px]">
                    <AlertTriangle className="h-3 w-3" />
                    Google may truncate titles over {TITLE_MAX} characters.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="serp-desc" className="text-xs">
                    Meta Description
                  </Label>
                  <Badge
                    variant={
                      descStatus === "good"
                        ? "secondary"
                        : descStatus === "long" || descStatus === "empty"
                          ? "destructive"
                          : "outline"
                    }
                    className="font-mono text-[10px]"
                  >
                    {description.length}/{activeDescMax}
                  </Badge>
                </div>
                <Textarea
                  id="serp-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="serp-url" className="text-xs">
                  Page URL
                </Label>
                <Input
                  id="serp-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="serp-site" className="text-xs">
                    Site Name
                  </Label>
                  <Input
                    id="serp-site"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="serp-fav" className="text-xs">
                    Favicon URL
                  </Label>
                  <Input
                    id="serp-fav"
                    value={faviconUrl}
                    onChange={(e) => setFaviconUrl(e.target.value)}
                    placeholder="Auto on fetch"
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="serp-query" className="text-xs">
                  Target Keyword (highlights in bold)
                </Label>
                <Input
                  id="serp-query"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between border-t pt-3">
                <div className="flex items-center gap-2">
                  <Switch
                    id="show-date"
                    checked={showDate}
                    onCheckedChange={setShowDate}
                  />
                  <Label htmlFor="show-date" className="text-xs">
                    Publish date
                  </Label>
                </div>
                {showDate && (
                  <Input
                    value={dateStamp}
                    onChange={(e) => setDateStamp(e.target.value)}
                    className="h-8 w-32 text-xs"
                  />
                )}
              </div>
            </TabsContent>

            {/* Structured Data Controls */}
            <TabsContent value="schema" className="space-y-4">
              {/* Google JSON-LD Gallery Selector */}
              <div className="space-y-2.5 rounded-md border p-3">
                <div className="flex items-center justify-between gap-2">
                  <Label className="flex items-center gap-1.5 text-xs font-medium">
                    <Braces className="h-3.5 w-3.5" />
                    Google JSON-LD Gallery ({selectedSchemas.length}/
                    {GOOGLE_SCHEMA_GALLERY.length})
                  </Label>
                  <div className="flex gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="h-6 px-2 text-[10px]"
                      onClick={addAllSchemas}
                    >
                      Add All
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-[10px]"
                      onClick={() => setSelectedSchemas(["website"])}
                    >
                      Reset
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {GOOGLE_SCHEMA_GALLERY.map((preset) => {
                    const active = selectedSchemas.includes(preset.id);
                    return (
                      <Button
                        key={preset.id}
                        type="button"
                        size="sm"
                        variant={active ? "default" : "outline"}
                        className="h-6 px-2 text-[10px]"
                        onClick={() => toggleSchema(preset.id)}
                      >
                        {preset.label}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Inputs for Every Selected Schema */}
              {activePresetsWithFields.length > 0 && (
                <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
                  {activePresetsWithFields.map((preset) => (
                    <div
                      key={preset.id}
                      className="space-y-2.5 rounded-md border p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">
                          {preset.label} Details
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {preset.category}
                        </Badge>
                      </div>

                      {preset.fields.map((field) => {
                        const val = schemaValues[preset.id]?.[field.key] ?? "";
                        return (
                          <div key={field.key} className="space-y-1">
                            <Label className="text-[11px]">{field.label}</Label>
                            {field.type === "textarea" ? (
                              <Textarea
                                rows={2}
                                value={val}
                                onChange={(e) =>
                                  updateSchemaField(
                                    preset.id,
                                    field.key,
                                    e.target.value,
                                  )
                                }
                                placeholder={field.placeholder}
                                className="text-xs"
                              />
                            ) : (
                              <Input
                                value={val}
                                onChange={(e) =>
                                  updateSchemaField(
                                    preset.id,
                                    field.key,
                                    e.target.value,
                                  )
                                }
                                placeholder={field.placeholder}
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
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="toggle-rating"
                    className="text-xs font-medium"
                  >
                    Rating & Price Snippet
                  </Label>
                  <Switch
                    id="toggle-rating"
                    checked={showRating}
                    onCheckedChange={setShowRating}
                  />
                </div>
                {showRating && (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px]">Rating</Label>
                      <Input
                        value={ratingValue}
                        onChange={(e) => setRatingValue(e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px]">Reviews</Label>
                      <Input
                        value={reviewCount}
                        onChange={(e) => setReviewCount(e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px]">Price</Label>
                      <Input
                        value={priceLabel}
                        onChange={(e) => setPriceLabel(e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3 rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="toggle-faq" className="text-xs font-medium">
                    FAQ Accordion Snippet
                  </Label>
                  <Switch
                    id="toggle-faq"
                    checked={showFaq}
                    onCheckedChange={setShowFaq}
                  />
                </div>
                {showFaq && (
                  <div className="space-y-2.5">
                    <div className="space-y-1">
                      <Input
                        value={faq1Q}
                        onChange={(e) => setFaq1Q(e.target.value)}
                        placeholder="Question 1"
                        className="h-8 text-xs"
                      />
                      <Input
                        value={faq1A}
                        onChange={(e) => setFaq1A(e.target.value)}
                        placeholder="Answer 1"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Input
                        value={faq2Q}
                        onChange={(e) => setFaq2Q(e.target.value)}
                        placeholder="Question 2"
                        className="h-8 text-xs"
                      />
                      <Input
                        value={faq2A}
                        onChange={(e) => setFaq2A(e.target.value)}
                        placeholder="Answer 2"
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Right: Live Google Preview */}
        <div className="space-y-4 lg:col-span-7">
          {/* Toolbar */}
          <div className="flex items-center justify-between">
            <div className="bg-muted inline-flex rounded-md p-0.5">
              <Button
                type="button"
                variant={device === "desktop" ? "secondary" : "ghost"}
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() => setDevice("desktop")}
              >
                <Monitor className="mr-1.5 h-3.5 w-3.5" />
                Desktop
              </Button>
              <Button
                type="button"
                variant={device === "mobile" ? "secondary" : "ghost"}
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() => setDevice("mobile")}
              >
                <Smartphone className="mr-1.5 h-3.5 w-3.5" />
                Mobile
              </Button>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setDarkSerp((prev) => !prev)}
              title="Toggle Google Light / Dark mode"
            >
              {darkSerp ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Result Canvas */}
          <div
            className={`rounded-xl border p-6 transition-colors sm:p-8 ${
              darkSerp
                ? "border-zinc-800 bg-[#202124] text-[#bdc1c6]"
                : "border-zinc-200 bg-white text-[#4d5156]"
            }`}
          >
            <div
              className={
                device === "mobile"
                  ? "mx-auto max-w-[360px] rounded-xl border p-4 " +
                    (darkSerp ? "border-zinc-700" : "border-zinc-200")
                  : "max-w-[600px]"
              }
            >
              {/* Favicon + Site Name + Breadcrumb */}
              <div className="mb-1.5 flex items-center gap-2.5">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border text-xs font-semibold ${
                    darkSerp
                      ? "border-zinc-700 bg-zinc-800 text-zinc-200"
                      : "border-zinc-200 bg-zinc-100 text-zinc-700"
                  }`}
                >
                  {faviconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={faviconUrl}
                      alt=""
                      className="h-4 w-4 object-contain"
                    />
                  ) : (
                    (siteName || host).slice(0, 1).toUpperCase()
                  )}
                </div>

                <div className="min-w-0 flex-1 leading-tight">
                  <p
                    className={`truncate text-sm ${
                      darkSerp ? "text-[#dadce0]" : "text-[#202124]"
                    }`}
                  >
                    {siteName || host}
                  </p>
                  <p
                    className={`truncate text-xs ${
                      darkSerp ? "text-[#bdc1c6]" : "text-[#4d5156]"
                    }`}
                  >
                    {crumbs}
                  </p>
                </div>

                <MoreVertical className="h-4 w-4 shrink-0 opacity-60" />
              </div>

              {/* Blue Title Link */}
              <h2
                className={`mb-1 cursor-pointer leading-snug font-normal hover:underline ${
                  device === "mobile" ? "text-[18px]" : "text-[20px]"
                } ${darkSerp ? "text-[#8ab4f8]" : "text-[#1a0dab]"}`}
              >
                {displayTitle}
              </h2>

              {/* Description Snippet */}
              <p
                className={`text-sm leading-relaxed ${
                  darkSerp ? "text-[#bdc1c6]" : "text-[#4d5156]"
                }`}
              >
                {showDate && dateStamp && (
                  <span
                    className={darkSerp ? "text-[#9aa0a6]" : "text-[#70757a]"}
                  >
                    {dateStamp} —{" "}
                  </span>
                )}
                {highlightKeywords(displayDesc, query)}
              </p>

              {/* Rich Snippet: Star Rating + Price */}
              {showRating && (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="flex items-center gap-0.5 text-[#fbbc04]">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </span>
                  <span
                    className={darkSerp ? "text-[#9aa0a6]" : "text-[#70757a]"}
                  >
                    Rating: {ratingValue} · {reviewCount} reviews
                    {priceLabel ? ` · ${priceLabel}` : ""}
                  </span>
                </div>
              )}

              {/* Rich Snippet: FAQ Accordion */}
              {showFaq && (faq1Q || faq2Q) && (
                <div
                  className={`mt-3 divide-y rounded-lg border text-xs ${
                    darkSerp
                      ? "divide-zinc-700 border-zinc-700"
                      : "divide-zinc-200 border-zinc-200"
                  }`}
                >
                  {[
                    { q: faq1Q, a: faq1A },
                    { q: faq2Q, a: faq2A },
                  ]
                    .filter((item) => item.q.trim())
                    .map((item, idx) => (
                      <div key={idx} className="space-y-1 p-2.5">
                        <div
                          className={`flex items-center justify-between gap-2 font-medium ${
                            darkSerp ? "text-[#dadce0]" : "text-[#202124]"
                          }`}
                        >
                          <span>{item.q}</span>
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        </div>
                        {item.a && <p className="opacity-80">{item.a}</p>}
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Checklist */}
          <Card className="grid grid-cols-1 gap-2 p-4 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-2">
              {titleStatus === "good" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
              )}
              <span>Title: {title.length} chars</span>
            </div>
            <div className="flex items-center gap-2">
              {descStatus === "good" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
              )}
              <span>Desc: {description.length} chars</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>Schemas: {selectedSchemas.length} active</span>
            </div>
          </Card>

          {/* Code Output Tabs */}
          <Tabs defaultValue="jsonld">
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="meta" className="text-xs">
                  HTML Meta Tags
                </TabsTrigger>
                <TabsTrigger value="jsonld" className="text-xs">
                  JSON-LD Schema
                </TabsTrigger>
              </TabsList>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => handleCopy("jsonld")}
              >
                {copied === "jsonld" ? (
                  <Check className="mr-1.5 h-3 w-3" />
                ) : (
                  <Copy className="mr-1.5 h-3 w-3" />
                )}
                {copied === "jsonld" ? "Copied Schema" : "Copy JSON-LD"}
              </Button>
            </div>
            <TabsContent value="meta">
              <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                <code>{snippetCode}</code>
              </pre>
            </TabsContent>
            <TabsContent value="jsonld">
              <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-200">
                <code>{jsonLdObject}</code>
              </pre>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}