"use client";

import { useState, useMemo } from "react";
import {
  Smartphone,
  Copy,
  Check,
  Download,
  Plus,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type DisplayMode = "standalone" | "fullscreen" | "minimal-ui" | "browser";
type OrientationMode =
  | "any"
  | "natural"
  | "portrait"
  | "landscape"
  | "portrait-primary"
  | "landscape-primary";

interface ManifestIcon {
  id: string;
  src: string;
  sizes: string;
  type: string;
  purpose: "any" | "maskable" | "monochrome";
}

interface ManifestShortcut {
  id: string;
  name: string;
  short_name: string;
  url: string;
  description: string;
}

export default function ManifestGeneratorPage() {
  const [name, setName] = useState("CodeWithAjoyDas");
  const [shortName, setShortName] = useState("CWAD");
  const [description, setDescription] = useState(
    "Full-stack web apps, developer tools, technical guides, and open-source utilities.",
  );
  const [startUrl, setStartUrl] = useState("/");
  const [scope, setScope] = useState("/");
  const [display, setDisplay] = useState<DisplayMode>("standalone");
  const [orientation, setOrientation] = useState<OrientationMode>("portrait");
  const [lang, setLang] = useState("en");
  const [themeColor, setThemeColor] = useState("#09090b");
  const [backgroundColor, setBackgroundColor] = useState("#09090b");
  const [categories, setCategories] = useState("developer, productivity, utilities");

  const [icons, setIcons] = useState<ManifestIcon[]>([
    {
      id: "icon-192",
      src: "/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      id: "icon-512",
      src: "/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
    {
      id: "icon-512-maskable",
      src: "/icon-512-maskable.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ]);

  const [shortcuts, setShortcuts] = useState<ManifestShortcut[]>([
    {
      id: "sc-1",
      name: "Articles",
      short_name: "Articles",
      url: "/articles",
      description: "Read JavaScript and Next.js guides",
    },
  ]);

  const [copied, setCopied] = useState<"json" | "next" | "html" | null>(null);

  const resetDefaults = () => {
    setName("CodeWithAjoyDas");
    setShortName("CWAD");
    setDescription(
      "Full-stack web apps, developer tools, technical guides, and open-source utilities.",
    );
    setStartUrl("/");
    setScope("/");
    setDisplay("standalone");
    setOrientation("portrait");
    setLang("en");
    setThemeColor("#09090b");
    setBackgroundColor("#09090b");
    setCategories("developer, productivity, utilities");
  };

  // Icon helpers
  const addIcon = () => {
    setIcons((prev) => [
      ...prev,
      {
        id: `icon-${Date.now()}`,
        src: "/icon-256.png",
        sizes: "256x256",
        type: "image/png",
        purpose: "any",
      },
    ]);
  };

  const removeIcon = (id: string) => {
    setIcons((prev) => prev.filter((i) => i.id !== id));
  };

  const updateIcon = (
    id: string,
    field: keyof ManifestIcon,
    value: string,
  ) => {
    setIcons((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    );
  };

  // Shortcut helpers
  const addShortcut = () => {
    setShortcuts((prev) => [
      ...prev,
      {
        id: `sc-${Date.now()}`,
        name: "",
        short_name: "",
        url: "/",
        description: "",
      },
    ]);
  };

  const removeShortcut = (id: string) => {
    setShortcuts((prev) => prev.filter((s) => s.id !== id));
  };

  const updateShortcut = (
    id: string,
    field: keyof ManifestShortcut,
    value: string,
  ) => {
    setShortcuts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  };

  // Build Manifest Object
  const manifestObject = useMemo(() => {
    const parsedCategories = categories
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const obj: Record<string, unknown> = {
      name: name.trim(),
      short_name: shortName.trim(),
      description: description.trim(),
      start_url: startUrl.trim() || "/",
      scope: scope.trim() || "/",
      display,
      orientation,
      lang: lang.trim() || "en",
      background_color: backgroundColor,
      theme_color: themeColor,
    };

    if (parsedCategories.length > 0) {
      obj.categories = parsedCategories;
    }

    obj.icons = icons
      .filter((i) => i.src.trim())
      .map(({ src, sizes, type, purpose }) => ({
        src: src.trim(),
        sizes: sizes.trim(),
        type: type.trim() || "image/png",
        purpose,
      }));

    const validShortcuts = shortcuts.filter(
      (s) => s.name.trim() && s.url.trim(),
    );
    if (validShortcuts.length > 0) {
      obj.shortcuts = validShortcuts.map(
        ({ name: sName, short_name, url, description: sDesc }) => ({
          name: sName.trim(),
          short_name: (short_name || sName).trim(),
          url: url.trim(),
          ...(sDesc.trim() ? { description: sDesc.trim() } : {}),
        }),
      );
    }

    return obj;
  }, [
    name,
    shortName,
    description,
    startUrl,
    scope,
    display,
    orientation,
    lang,
    backgroundColor,
    themeColor,
    categories,
    icons,
    shortcuts,
  ]);

  const manifestJson = useMemo(
    () => JSON.stringify(manifestObject, null, 2),
    [manifestObject],
  );

  const nextManifestTs = useMemo(
    () => `// src/app/manifest.ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return ${manifestJson};
}`,
    [manifestJson],
  );

  const htmlLinkSnippet = `<link rel="manifest" href="/site.webmanifest" />
<meta name="theme-color" content="${themeColor}" />`;

  const handleCopy = (type: "json" | "next" | "html") => {
    const content =
      type === "json"
        ? manifestJson
        : type === "next"
          ? nextManifestTs
          : htmlLinkSnippet;
    navigator.clipboard.writeText(content);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([manifestJson], {
      type: "application/manifest+json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site.webmanifest";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Smartphone className="h-6 w-6" />
            Web App Manifest Generator
          </h1>
          <p className="text-muted-foreground text-sm">
            Configure your PWA{" "}
            <code className="text-xs">site.webmanifest</code> or Next.js App
            Router <code className="text-xs">src/app/manifest.ts</code> file
            with icons and app shortcuts.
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
            onClick={() => handleCopy("json")}
          >
            {copied === "json" ? (
              <Check className="mr-1.5 h-3.5 w-3.5" />
            ) : (
              <Copy className="mr-1.5 h-3.5 w-3.5" />
            )}
            {copied === "json" ? "Copied JSON" : "Copy JSON"}
          </Button>
          <Button size="sm" onClick={handleDownload}>
            <Download className="mr-1.5 h-3.5 w-3.5" />
            Download site.webmanifest
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Form */}
        <div className="space-y-4 lg:col-span-6">
          <Tabs defaultValue="general" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general" className="text-xs">
                General
              </TabsTrigger>
              <TabsTrigger value="icons" className="text-xs">
                Icons ({icons.length})
              </TabsTrigger>
              <TabsTrigger value="shortcuts" className="text-xs">
                Shortcuts ({shortcuts.length})
              </TabsTrigger>
            </TabsList>

            {/* General Tab */}
            <TabsContent value="general">
              <Card className="space-y-3.5 p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">App Name</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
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
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Start URL</Label>
                    <Input
                      value={startUrl}
                      onChange={(e) => setStartUrl(e.target.value)}
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Scope</Label>
                    <Input
                      value={scope}
                      onChange={(e) => setScope(e.target.value)}
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Display</Label>
                    <select
                      value={display}
                      onChange={(e) =>
                        setDisplay(e.target.value as DisplayMode)
                      }
                      className="border-input bg-background h-8 w-full rounded-md border px-2 text-xs"
                    >
                      <option value="standalone">standalone</option>
                      <option value="fullscreen">fullscreen</option>
                      <option value="minimal-ui">minimal-ui</option>
                      <option value="browser">browser</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Orientation</Label>
                    <select
                      value={orientation}
                      onChange={(e) =>
                        setOrientation(e.target.value as OrientationMode)
                      }
                      className="border-input bg-background h-8 w-full rounded-md border px-2 text-xs"
                    >
                      <option value="any">any</option>
                      <option value="natural">natural</option>
                      <option value="portrait">portrait</option>
                      <option value="landscape">landscape</option>
                      <option value="portrait-primary">portrait-primary</option>
                      <option value="landscape-primary">
                        landscape-primary
                      </option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Language</Label>
                    <Input
                      value={lang}
                      onChange={(e) => setLang(e.target.value)}
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Theme Color</Label>
                    <div className="flex gap-1.5">
                      <input
                        type="color"
                        value={themeColor}
                        onChange={(e) => setThemeColor(e.target.value)}
                        className="h-8 w-8 cursor-pointer rounded border"
                      />
                      <Input
                        value={themeColor}
                        onChange={(e) => setThemeColor(e.target.value)}
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Background Color</Label>
                    <div className="flex gap-1.5">
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="h-8 w-8 cursor-pointer rounded border"
                      />
                      <Input
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">
                    Categories (comma-separated)
                  </Label>
                  <Input
                    value={categories}
                    onChange={(e) => setCategories(e.target.value)}
                    placeholder="developer, productivity, utilities"
                    className="h-8 text-xs"
                  />
                </div>
              </Card>
            </TabsContent>

            {/* Icons Tab */}
            <TabsContent value="icons" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-xs font-medium uppercase">
                  Manifest Icons
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 px-2.5 text-xs"
                  onClick={addIcon}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add Icon
                </Button>
              </div>

              {icons.map((icon) => (
                <Card key={icon.id} className="space-y-2 p-3">
                  <div className="flex items-center gap-2">
                    <Input
                      value={icon.src}
                      onChange={(e) =>
                        updateIcon(icon.id, "src", e.target.value)
                      }
                      placeholder="/icon-192.png"
                      className="h-8 font-mono text-xs"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 shrink-0"
                      onClick={() => removeIcon(icon.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      value={icon.sizes}
                      onChange={(e) =>
                        updateIcon(icon.id, "sizes", e.target.value)
                      }
                      placeholder="192x192"
                      className="h-7 font-mono text-[11px]"
                    />
                    <Input
                      value={icon.type}
                      onChange={(e) =>
                        updateIcon(icon.id, "type", e.target.value)
                      }
                      placeholder="image/png"
                      className="h-7 font-mono text-[11px]"
                    />
                    <select
                      value={icon.purpose}
                      onChange={(e) =>
                        updateIcon(icon.id, "purpose", e.target.value)
                      }
                      className="border-input bg-background h-7 rounded-md border px-2 text-[11px]"
                    >
                      <option value="any">any</option>
                      <option value="maskable">maskable</option>
                      <option value="monochrome">monochrome</option>
                    </select>
                  </div>
                </Card>
              ))}
            </TabsContent>

            {/* Shortcuts Tab */}
            <TabsContent value="shortcuts" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-xs font-medium uppercase">
                  App Shortcuts
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 px-2.5 text-xs"
                  onClick={addShortcut}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add Shortcut
                </Button>
              </div>

              {shortcuts.map((sc) => (
                <Card key={sc.id} className="space-y-2 p-3">
                  <div className="flex items-center gap-2">
                    <Input
                      value={sc.name}
                      onChange={(e) =>
                        updateShortcut(sc.id, "name", e.target.value)
                      }
                      placeholder="Shortcut name"
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 shrink-0"
                      onClick={() => removeShortcut(sc.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={sc.short_name}
                      onChange={(e) =>
                        updateShortcut(sc.id, "short_name", e.target.value)
                      }
                      placeholder="Short name"
                      className="h-7 text-[11px]"
                    />
                    <Input
                      value={sc.url}
                      onChange={(e) =>
                        updateShortcut(sc.id, "url", e.target.value)
                      }
                      placeholder="/articles"
                      className="h-7 font-mono text-[11px]"
                    />
                  </div>
                  <Input
                    value={sc.description}
                    onChange={(e) =>
                      updateShortcut(sc.id, "description", e.target.value)
                    }
                    placeholder="Description (optional)"
                    className="h-7 text-[11px]"
                  />
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Splash Preview & Code Output */}
        <div className="space-y-5 lg:col-span-6">
          {/* Live Splash Screen Preview */}
          {/* Live Mobile Frame Preview */}
          <Card className="space-y-4 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Mobile Preview</span>
              <div className="flex items-center gap-1.5">
                <Badge variant="outline" className="font-mono text-[10px]">
                  {display}
                </Badge>
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {orientation}
                </Badge>
              </div>
            </div>

            <Tabs defaultValue="splash" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="splash" className="text-xs">
                  Splash Screen
                </TabsTrigger>
                <TabsTrigger value="home" className="text-xs">
                  Home Screen
                </TabsTrigger>
              </TabsList>

              {/* Splash Screen inside Mobile Frame */}
              <TabsContent value="splash" className="flex justify-center pt-3">
                <div className="relative rounded-[2.6rem] border-[6px] border-zinc-800 bg-zinc-900 p-1 shadow-2xl ring-1 ring-white/10">
                  {/* Side hardware buttons */}
                  <div className="absolute top-20 -left-[9px] h-8 w-[3px] rounded-l-sm bg-zinc-700" />
                  <div className="absolute top-32 -left-[9px] h-12 w-[3px] rounded-l-sm bg-zinc-700" />
                  <div className="absolute top-28 -right-[9px] h-14 w-[3px] rounded-r-sm bg-zinc-700" />

                  {/* Phone Screen */}
                  <div
                    className="relative flex h-[430px] w-[220px] flex-col items-center justify-between overflow-hidden rounded-[2.1rem] px-5 py-3 text-center transition-colors"
                    style={{ backgroundColor }}
                  >
                    {/* Status Bar + Notch */}
                    <div className="flex w-full items-center justify-between text-[10px] font-medium text-white/80">
                      <span>9:41</span>
                      <div className="h-4 w-16 rounded-full bg-black/90" />
                      <span>5G</span>
                    </div>

                    {/* Centered App Icon & Name */}
                    <div className="flex flex-col items-center gap-3">
                      <div
                        className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 text-lg font-bold text-white shadow-lg"
                        style={{ backgroundColor: themeColor }}
                      >
                        {(shortName || name || "A").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-white">
                          {name || "App Name"}
                        </p>
                        <p className="line-clamp-2 text-[10px] leading-snug text-white/60">
                          {description}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Home Gesture Bar */}
                    <div className="h-1 w-20 rounded-full bg-white/35" />
                  </div>
                </div>
              </TabsContent>

              {/* Home Screen inside Mobile Frame */}
              <TabsContent value="home" className="flex justify-center pt-3">
                <div className="relative rounded-[2.6rem] border-[6px] border-zinc-800 bg-zinc-900 p-1 shadow-2xl ring-1 ring-white/10">
                  <div className="absolute top-20 -left-[9px] h-8 w-[3px] rounded-l-sm bg-zinc-700" />
                  <div className="absolute top-32 -left-[9px] h-12 w-[3px] rounded-l-sm bg-zinc-700" />
                  <div className="absolute top-28 -right-[9px] h-14 w-[3px] rounded-r-sm bg-zinc-700" />

                  <div className="relative flex h-[430px] w-[220px] flex-col justify-between overflow-hidden rounded-[2.1rem] bg-gradient-to-b from-zinc-900 via-zinc-950 to-black px-4 py-3">
                    {/* Status Bar */}
                    <div className="flex w-full items-center justify-between text-[10px] font-medium text-white/80">
                      <span>9:41</span>
                      <div className="h-4 w-16 rounded-full bg-black/90" />
                      <span>5G</span>
                    </div>

                    {/* App Grid */}
                    <div className="my-auto grid grid-cols-3 gap-x-3 gap-y-5">
                      {/* User's PWA Icon */}
                      <div className="flex flex-col items-center gap-1.5">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 text-sm font-bold text-white shadow-md"
                          style={{ backgroundColor: themeColor }}
                        >
                          {(shortName || name || "A").slice(0, 2).toUpperCase()}
                        </div>
                        <span className="max-w-full truncate text-[9px] font-medium text-white">
                          {shortName || name}
                        </span>
                      </div>

                      {/* Placeholder OS Icons */}
                      {["Mail", "Maps", "Files", "Clock", "Notes"].map(
                        (label) => (
                          <div
                            key={label}
                            className="flex flex-col items-center gap-1.5 opacity-40"
                          >
                            <div className="h-12 w-12 rounded-xl bg-zinc-800" />
                            <span className="text-[9px] text-white/70">
                              {label}
                            </span>
                          </div>
                        ),
                      )}
                    </div>

                    {/* Dock + Home Bar */}
                    <div className="space-y-3">
                      <div className="flex justify-around rounded-2xl bg-white/10 p-2 backdrop-blur-sm">
                        <div className="h-8 w-8 rounded-lg bg-zinc-700/70" />
                        <div className="h-8 w-8 rounded-lg bg-zinc-700/70" />
                        <div className="h-8 w-8 rounded-lg bg-zinc-700/70" />
                      </div>
                      <div className="mx-auto h-1 w-20 rounded-full bg-white/35" />
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </Card>

          {/* Code Tabs */}
          <Tabs defaultValue="json">
            <TabsList>
              <TabsTrigger value="json" className="text-xs">
                site.webmanifest
              </TabsTrigger>
              <TabsTrigger value="next" className="text-xs">
                app/manifest.ts
              </TabsTrigger>
              <TabsTrigger value="html" className="text-xs">
                HTML &lt;head&gt;
              </TabsTrigger>
            </TabsList>

            <TabsContent value="json" className="space-y-2 pt-2">
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => handleCopy("json")}
                >
                  {copied === "json" ? (
                    <Check className="mr-1.5 h-3 w-3" />
                  ) : (
                    <Copy className="mr-1.5 h-3 w-3" />
                  )}
                  Copy JSON
                </Button>
              </div>
              <pre className="max-h-[46vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                <code>{manifestJson}</code>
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
                  Copy manifest.ts
                </Button>
              </div>
              <pre className="max-h-[46vh] overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                <code>{nextManifestTs}</code>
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
              <pre className="overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                <code>{htmlLinkSnippet}</code>
              </pre>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}