import { NextResponse } from "next/server";
import sharp from "sharp";
import JSZip from "jszip";


type PackType = "all" | "web" | "android";

function parseHex(hex: string) {
  const cleaned = hex.replace("#", "").trim();
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned.slice(0, 2), 16),
      g: parseInt(cleaned.slice(2, 4), 16),
      b: parseInt(cleaned.slice(4, 6), 16),
      alpha: 1,
    };
  }
  return { r: 9, g: 9, b: 11, alpha: 1 };
}

async function renderIcon(
  input: Buffer,
  size: number,
  options: {
    bgHex: string;
    transparent?: boolean;
    paddingPercent?: number;
    rounded?: boolean;
  },
): Promise<Buffer> {
  const pad = Math.round(((options.paddingPercent ?? 0) / 100) * size);
  const innerSize = Math.max(1, size - pad * 2);

  const resizedLogo = await sharp(input)
    .resize(innerSize, innerSize, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  const background = options.transparent
    ? { r: 0, g: 0, b: 0, alpha: 0 }
    : parseHex(options.bgHex);

  let icon = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background,
    },
  }).composite([{ input: resizedLogo, gravity: "center" }]);

  if (options.rounded) {
    const circleMask = Buffer.from(
      `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
    );
    icon = icon.composite([{ input: circleMask, blend: "dest-in" }]);
  }

  return icon.png().toBuffer();
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload an image file (PNG, JPG, WebP, or SVG)." },
        { status: 400 },
      );
    }

    const pack = String(formData.get("pack") || "all") as PackType;
    const appName = String(formData.get("appName") || "My App").trim();
    const shortName = String(formData.get("shortName") || appName).trim();
    const bgHex = String(formData.get("bgColor") || "#09090b");
    const themeHex = String(formData.get("themeColor") || bgHex);
    const paddingPercent = Math.min(
      35,
      Math.max(0, Number(formData.get("padding") || 12)),
    );
    const transparent =
      String(formData.get("transparent") || "false") === "true";

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const zip = new JSZip();

    const includeWeb = pack === "all" || pack === "web";
    const includeAndroid = pack === "all" || pack === "android";

    // Build Web & PWA Icons
    if (includeWeb) {
      const webFolder = pack === "all" ? zip.folder("web")! : zip;

      const [f16, f32, f48, apple180, pwa192, pwa512, maskable512] =
        await Promise.all([
          renderIcon(inputBuffer, 16, {
            bgHex,
            transparent,
            paddingPercent: 0,
          }),
          renderIcon(inputBuffer, 32, {
            bgHex,
            transparent,
            paddingPercent: 0,
          }),
          renderIcon(inputBuffer, 48, {
            bgHex,
            transparent,
            paddingPercent: 0,
          }),
          renderIcon(inputBuffer, 180, {
            bgHex,
            transparent: false,
            paddingPercent,
          }),
          renderIcon(inputBuffer, 192, { bgHex, transparent, paddingPercent }),
          renderIcon(inputBuffer, 512, { bgHex, transparent, paddingPercent }),
          renderIcon(inputBuffer, 512, {
            bgHex,
            transparent: false,
            paddingPercent: Math.max(20, paddingPercent),
          }),
        ]);

      webFolder.file("favicon-16x16.png", f16);
      webFolder.file("favicon-32x32.png", f32);
      webFolder.file("favicon-48x48.png", f48);
      // Standard PNG-backed favicon.ico fallback compatible with modern browsers
      webFolder.file("favicon.ico", f32);
      webFolder.file("apple-touch-icon.png", apple180);
      webFolder.file("icon-192.png", pwa192);
      webFolder.file("icon-512.png", pwa512);
      webFolder.file("icon-512-maskable.png", maskable512);

      const manifest = {
        name: appName,
        short_name: shortName,
        start_url: "/",
        display: "standalone",
        background_color: bgHex,
        theme_color: themeHex,
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icon-512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      };
      webFolder.file("site.webmanifest", JSON.stringify(manifest, null, 2));
    }

    // Build Android Mobile Dev mipmap Icons
    if (includeAndroid) {
      const androidFolder = pack === "all" ? zip.folder("android")! : zip;
      const densities = [
        { name: "mipmap-mdpi", size: 48 },
        { name: "mipmap-hdpi", size: 72 },
        { name: "mipmap-xhdpi", size: 96 },
        { name: "mipmap-xxhdpi", size: 144 },
        { name: "mipmap-xxxhdpi", size: 192 },
      ];

      await Promise.all(
        densities.map(async ({ name, size }) => {
          const [square, round] = await Promise.all([
            renderIcon(inputBuffer, size, {
              bgHex,
              transparent: false,
              paddingPercent,
            }),
            renderIcon(inputBuffer, size, {
              bgHex,
              transparent: false,
              paddingPercent,
              rounded: true,
            }),
          ]);

          androidFolder.file(`res/${name}/ic_launcher.png`, square);
          androidFolder.file(`res/${name}/ic_launcher_round.png`, round);
        }),
      );

      const playstoreIcon = await renderIcon(inputBuffer, 512, {
        bgHex,
        transparent: false,
        paddingPercent,
      });
      androidFolder.file("playstore-icon.png", playstoreIcon);
    }

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
    const safeName =
      appName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "icons";
    const fileName = `${safeName}-${pack}-icons.zip`;

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate icon package.",
      },
      { status: 500 },
    );
  }
}
