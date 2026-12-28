import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { z } from "zod";
import { auditHtml } from "@webnator/seo-geo-audit";
import type { GeoCheckItem, PageGeoAudit } from "@/types/geo-audit";

const requestSchema = z.object({
  url: z.string().url(),
  maxPages: z.number().min(1).max(300).optional().default(300),
});

async function safeFetchText(
  url: string,
  timeoutMs = 12000,
): Promise<{
  text: string;
  status: number;
  headers: Record<string, string>;
} | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; CWAD-SEO-GEO-Bot/1.0)",
      },
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      headers[k.toLowerCase()] = v;
    });
    return { text: await res.text(), status: res.status, headers };
  } catch {
    return null;
  }
}

const normalizeUrl = (u: string) => {
  const parsed = new URL(u);
  parsed.hash = "";
  parsed.search = ""; // prevents ?ref=, ?utm=, ?tab= from crawling the same page twice
  return parsed.href.replace(/\/$/, "");
};

const isCrawlable = (href: string, origin: string) => {
  try {
    const abs = new URL(href, origin);
    return (
      abs.origin === origin &&
      !abs.pathname.match(
        /\.(png|jpg|jpeg|svg|webp|gif|pdf|zip|css|js|ico|xml|json|woff2?)$/i,
      )
    );
  } catch {
    return false;
  }
};

// Recursively read sitemap.xml and any child sitemaps
async function collectSitemapUrls(
  sitemapUrl: string,
  origin: string,
  visited = new Set<string>(),
  out = new Set<string>(),
) {
  if (visited.has(sitemapUrl)) return out;
  visited.add(sitemapUrl);

  const res = await safeFetchText(sitemapUrl);
  if (!res?.text) return out;

  const $ = cheerio.load(res.text, { xmlMode: true });
  const children: string[] = [];

  $("loc").each((_, el) => {
    const loc = $(el).text().trim();
    if (!loc.startsWith(origin)) return;
    if (loc.endsWith(".xml")) {
      children.push(loc);
    } else if (isCrawlable(loc, origin)) {
      out.add(normalizeUrl(loc));
    }
  });

  for (const child of children) {
    await collectSitemapUrls(child, origin, visited, out);
  }
  return out;
}

function extractMeta(html: string, origin: string) {
  const $ = cheerio.load(html);
  const getMeta = (names: string[]) => {
    for (const n of names) {
      const val =
        $(`meta[property="${n}"]`).attr("content") ||
        $(`meta[name="${n}"]`).attr("content");
      if (val?.trim()) return val.trim();
    }
    return "";
  };

  let ogImage = getMeta(["og:image", "twitter:image"]);
  if (ogImage && !ogImage.startsWith("http")) {
    try {
      ogImage = new URL(ogImage, origin).href;
    } catch {
      // keep raw
    }
  }

  return {
    title: $("title").first().text().trim(),
    description: getMeta(["description"]),
    ogTitle: getMeta(["og:title", "twitter:title"]),
    ogDescription: getMeta(["og:description", "twitter:description"]),
    ogImage,
    canonical: $('link[rel="canonical"]').attr("href")?.trim() || "",
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { url, maxPages } = requestSchema.parse(body);
    const origin = new URL(url).origin;
    const startUrl = normalizeUrl(url);

    // 1. Fetch site-level SEO/GEO files in parallel
    const [robotsRes, sitemapRes, llmsRes, homeRes] = await Promise.all([
      safeFetchText(`${origin}/robots.txt`),
      safeFetchText(`${origin}/sitemap.xml`),
      safeFetchText(`${origin}/llms.txt`),
      safeFetchText(startUrl),
    ]);

    if (!homeRes) {
      return NextResponse.json(
        { error: "Could not reach the target URL." },
        { status: 400 },
      );
    }

    // 2. Seed deduplicated queue from sitemap(s) + homepage
    const sitemapUrls = await collectSitemapUrls(
      `${origin}/sitemap.xml`,
      origin,
    );

    const discovered = new Set<string>([startUrl, ...sitemapUrls]);
    const queue: string[] = Array.from(discovered);
    const visited = new Set<string>();
    const pages: PageGeoAudit[] = [];
    const failedUrls: string[] = [];

    const BATCH_SIZE = 5;

    // 3. Crawl in batches & discover links on EVERY page
    while (queue.length > 0 && pages.length < maxPages) {
      const batch: string[] = [];
      while (queue.length > 0 && batch.length < BATCH_SIZE) {
        const next = queue.shift()!;
        if (!visited.has(next)) {
          visited.add(next);
          batch.push(next);
        }
      }
      if (batch.length === 0) break;

      const results = await Promise.allSettled(
        batch.map(async (targetUrl): Promise<PageGeoAudit> => {
          const pageRes =
            targetUrl === startUrl
              ? homeRes
              : await safeFetchText(targetUrl, 12000);
          if (!pageRes) throw new Error(targetUrl);

          // Discover new unique internal links from this page
          const $page = cheerio.load(pageRes.text);
          $page("a[href]").each((_, el) => {
            const href = $page(el).attr("href");
            if (!href || !isCrawlable(href, origin)) return;
            const normalized = normalizeUrl(new URL(href, origin).href);
            if (
              !discovered.has(normalized) &&
              !visited.has(normalized) &&
              discovered.size < maxPages
            ) {
              discovered.add(normalized);
              queue.push(normalized);
            }
          });

          const rawAudit = auditHtml(pageRes.text, {
            url: targetUrl,
            robots: robotsRes?.text,
            sitemap: sitemapRes?.text,
            llmsTxt: llmsRes?.text,
            headers: pageRes.headers,
          }) as unknown as {
            score?: number;
            checks?: GeoCheckItem[];
          };

          const checks: GeoCheckItem[] = Array.isArray(rawAudit?.checks)
            ? rawAudit.checks
            : [];

          const score =
            typeof rawAudit?.score === "number"
              ? Math.round(rawAudit.score)
              : checks.length > 0
                ? Math.round(
                    (checks.reduce(
                      (acc, c) =>
                        acc +
                        (c.status === "pass"
                          ? 1
                          : c.status === "warn"
                            ? 0.5
                            : 0),
                      0,
                    ) /
                      checks.length) *
                      100,
                  )
                : 0;

          return {
            url: targetUrl,
            path: new URL(targetUrl).pathname || "/",
            status: pageRes.status,
            score,
            checks,
            extractedMeta: extractMeta(pageRes.text, origin),
          };
        }),
      );

      for (const r of results) {
        if (r.status === "fulfilled") {
          pages.push(r.value);
        } else {
          failedUrls.push(String(r.reason));
        }
      }
    }

    pages.sort((a, b) => a.score - b.score);

    const averageScore =
      pages.length > 0
        ? Math.round(pages.reduce((s, p) => s + p.score, 0) / pages.length)
        : 0;

    return NextResponse.json({
      origin,
      totalDiscovered: discovered.size,
      auditedCount: pages.length,
      averageScore,
      failedUrls,
      siteFiles: {
        hasRobots: Boolean(robotsRes?.text),
        hasSitemap: Boolean(sitemapRes?.text),
        hasLlmsTxt: Boolean(llmsRes?.text),
      },
      pages,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 },
    );
  }
}
