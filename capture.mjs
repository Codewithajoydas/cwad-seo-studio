import { chromium } from "playwright";

const baseUrl = "https://cwad-seo-studio.codewithajoydas.in"; // Replace with your live URL
const pages = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/audit", priority: 0.8, changeFrequency: "weekly" },
  { path: "/favicons", priority: 0.7, changeFrequency: "monthly" },
  { path: "/indexing", priority: 0.7, changeFrequency: "monthly" },
  { path: "/keywords", priority: 0.7, changeFrequency: "monthly" },
  { path: "/llms-txt", priority: 0.7, changeFrequency: "monthly" },
  { path: "/manifest", priority: 0.7, changeFrequency: "monthly" },
  { path: "/meta-tags", priority: 0.8, changeFrequency: "weekly" },
  { path: "/og-studio", priority: 0.8, changeFrequency: "weekly" },
  { path: "/redirects", priority: 0.7, changeFrequency: "monthly" },
  { path: "/schema", priority: 0.8, changeFrequency: "weekly" },
  { path: "/serp", priority: 0.8, changeFrequency: "weekly" },
  { path: "/sitemap-robots", priority: 0.7, changeFrequency: "monthly" },
  { path: "/social", priority: 0.7, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  {
    path: "/terms_of_service.html",
    priority: 0.3,
    changeFrequency: "yearly",
  },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

for (const route of pages) {
  // Turn "/" into "home", "/audit" into "audit", "/terms_of_service.html" into "terms_of_service"
  const fileName =
    route.path === "/"
      ? "home"
      : route.path
          .replace(/^\//, "")
          .replace(/\.html$/, "")
          .replace(/\//g, "-");

  await page.goto(`${baseUrl}${route.path}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${fileName}.png`, fullPage: true });
  console.log(`Captured: ${fileName}.png`);
}

await browser.close();
