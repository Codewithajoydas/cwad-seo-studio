import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { z } from "zod";

const urlSchema = z.object({
  url: z.string().url(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { url } = urlSchema.parse(body);

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; CWAD-OG-Bot/1.0; +https://codewithajoydas.in)",
      },
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch URL (Status ${response.status})` },
        { status: 400 },
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const getMeta = (names: string[]) => {
      for (const name of names) {
        const content =
          $(`meta[property="${name}"]`).attr("content") ||
          $(`meta[name="${name}"]`).attr("content");
        if (content) return content;
      }
      return "";
    };

    const parsedUrl = new URL(url);

    return NextResponse.json({
      url,
      siteName: getMeta(["og:site_name"]) || parsedUrl.hostname,
      title:
        getMeta(["og:title", "twitter:title"]) ||
        $("title").first().text() ||
        "",
      description: getMeta([
        "og:description",
        "twitter:description",
        "description",
      ]),
      image: getMeta(["og:image", "twitter:image"]),
      handle: getMeta(["twitter:site", "twitter:creator"]) || "",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid URL" },
      { status: 400 },
    );
  }
}
