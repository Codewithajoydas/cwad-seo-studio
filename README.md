# CWAD SEO Studio

A minimal developer toolkit for auditing live websites, previewing Google and social link cards, generating Open Graph assets, and exporting production-ready Next.js App Router SEO code.

Built by [CodeWithAjoyDas](https://codewithajoydas.in).

## Features

### Audit & Search
- **Overview (`/`)** — Quick domain audit bar and tool launcher.
- **Full-Site Crawler (`/audit`)** — Scan sitemaps and internal links for missing titles, descriptions, canonicals, and image alt text.
- **SERP Simulator (`/serp`)** — Preview desktop and mobile Google search snippets with character and pixel truncation guides.

### Social & Assets
- **Social Previews (`/social`)** — Preview link cards side-by-side for X, LinkedIn, WhatsApp, and Discord.
- **OG Image Studio (`/og-studio`)** — Design `1200x630` Open Graph cards and export PNGs or dynamic `opengraph-image.tsx` code.
- **Favicon & Icons (`/favicons`)** — Generate `16px`, `32px`, `180px` Apple Touch, and `512px` PWA icons from text or SVG.

### Technical & AI SEO
- **JSON-LD Schema (`/schema`)** — Build structured data blocks for `Person`, `Article`, `FAQ`, and `WebSite`.
- **AI / llms.txt (`/llms-txt`)** — Generate clean Markdown summaries and bot rules for AI search crawlers.
- **Sitemap & Robots (`/sitemap-robots`)** — Generate `sitemap.ts` and `robots.ts` configs for Next.js App Router.
- **PWA Manifest (`/manifest`)** — Create web app manifest configurations.
- **IndexNow & Verify (`/indexing`)** — Set up indexing and site verification files.

### SEO Utilities
- **Meta Tag Generator (`/meta-tags`)** — Generate clean HTML head tags and Next.js metadata objects.
- **Redirect Rules (`/redirects`)** — Configure URL redirect rules.
- **Keyword & Slug Tool (`/keywords`)** — Clean and format URL slugs and target keywords.
- **Code Export Center (`/export`)** — Copy validated SEO outputs ready for deployment.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router)
- React & TypeScript
- Tailwind CSS
- shadcn/ui components
- [Lucide Icons](https://lucide.dev)
- `next/font` (Geist)

## Getting Started

Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```text
app/
  page.tsx            # Landing page & quick audit launcher
  loading.tsx         # Global loading skeleton
  error.tsx           # Route-level error boundary
  not-found.tsx       # Custom 404 page
  audit/              # Full-Site Crawler
  serp/               # SERP Simulator
  social/             # Social Previews
  og-studio/          # OG Image Studio
  favicons/           # Favicon & Icons
  schema/             # JSON-LD Schema
  llms-txt/           # AI / llms.txt
  sitemap-robots/     # Sitemap & Robots
  manifest/           # PWA Manifest
  indexing/           # IndexNow & Verify
  meta-tags/          # Meta Tag Generator
  redirects/          # Redirect Rules
  keywords/           # Keyword & Slug Tool
  export/             # Code Export Center
components/
  app-sidebar.tsx     # Main collapsible navigation sidebar
  ui/                 # shadcn/ui primitives
public/
  icon-512.png        # App brand icon
  privacy.html        # Standalone Privacy Policy page
  terms_of_service.html # Standalone Terms of Service page
```

## Legal Pages

Static legal pages are served directly from `public/`:

- Privacy Policy: `/privacy.html`
- Terms of Service: `/terms_of_service.html`

## Build & Production

```bash
npm run build
npm run start
```

## Deploy on Vercel

Deploy directly using the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme). See the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Author

- **CodeWithAjoyDas** — [codewithajoydas.in](https://codewithajoydas.in)