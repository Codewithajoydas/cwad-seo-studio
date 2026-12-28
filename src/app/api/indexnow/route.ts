import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const host = String(body.host || "").trim();
    const key = String(body.key || "").trim();
    const keyLocation = String(body.keyLocation || "").trim();
    const urlList: string[] = Array.isArray(body.urlList)
      ? body.urlList.map((u: string) => String(u).trim()).filter(Boolean)
      : [];

    if (!host || !key || urlList.length === 0) {
      return NextResponse.json(
        { error: "host, key, and at least one URL in urlList are required." },
        { status: 400 },
      );
    }

    const payload = {
      host,
      key,
      keyLocation: keyLocation || `https://${host}/${key}.txt`,
      urlList: urlList.slice(0, 10000),
    };

    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });

    const text = await res.text().catch(() => "");

    return NextResponse.json(
      {
        ok: res.ok,
        status: res.status,
        submitted: payload.urlList.length,
        message:
          res.status === 200
            ? "Submitted successfully."
            : res.status === 202
              ? "Accepted! Key validation is pending on IndexNow."
              : text || `IndexNow returned HTTP ${res.status}`,
      },
      { status: res.ok ? 200 : res.status },
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to contact IndexNow API.",
      },
      { status: 500 },
    );
  }
}
