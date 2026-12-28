import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
    title: "Privacy Policy | CWAD SEO Studio",
    description:
        "How CWAD SEO Studio handles submitted URLs, generated assets, browser storage, and site analytics.",
};

const LAST_UPDATED = "December 28, 2026";

const SECTIONS = [
    {
        id: "overview",
        number: "01",
        title: "Overview",
        content: [
            "CWAD SEO Studio is a developer utility suite operated by CodeWithAjoyDas (codewithajoydas.in). This Privacy Policy explains how information is handled when you use our site auditing, SERP simulation, social preview, OG image, favicon, schema, sitemap, robots, and llms.txt tools.",
            "We do not sell, rent, or trade your personal information or submitted website data to third parties.",
        ],
    },
    {
        id: "information-we-process",
        number: "02",
        title: "Information You Provide",
        content: [
            "When you use CWAD SEO Studio, you may enter public domain names, page URLs, meta titles, descriptions, JSON-LD fields, text, or SVG artwork into our tools.",
            "Most preview and code-generation utilities (such as the SERP Simulator, Social Previews, JSON-LD Schema builder, Sitemap & Robots generator, and llms.txt generator) are designed to run directly on the input you supply without requiring an account or sign-in.",
        ],
    },
    {
        id: "url-audits",
        number: "03",
        title: "How Live URL Audits Work",
        content: [
            "When you run a Full-Site Crawler scan or fetch a live page, the requested public URL is retrieved solely to read publicly accessible HTML, meta tags, Open Graph properties, canonical links, sitemaps, and robots directives needed to produce your report.",
            "You should only submit URLs that you own, manage, or are authorized to inspect. Standard web server logs (such as IP address, browser type, and request timestamp) may be processed temporarily by our hosting infrastructure for reliability, abuse prevention, and rate limiting.",
        ],
    },
    {
        id: "storage-and-cookies",
        number: "04",
        title: "Local Storage & Cookies",
        content: [
            "We may use browser local storage or essential cookies to remember interface preferences (such as dark or light mode), recent tool inputs, or session-level settings so your workspace feels consistent across visits.",
            "You can clear local storage and cookies at any time through your browser settings. We do not use intrusive cross-site advertising cookies.",
        ],
    },
    {
        id: "third-party-services",
        number: "05",
        title: "Third-Party Links & Services",
        content: [
            "Because our tools inspect and link to external websites, third-party domains you scan or visit are governed by their own privacy policies and terms. We are not responsible for the content, availability, or data practices of external sites.",
            "If hosting, CDN, or basic traffic-analytics providers are enabled in production, they process minimal technical telemetry strictly to keep the application fast and secure.",
        ],
    },
    {
        id: "retention-and-security",
        number: "06",
        title: "Data Retention & Security",
        content: [
            "Audit requests and temporary assets are kept only as long as necessary to return results to your browser or protect the service from automated abuse. We apply standard transport encryption (HTTPS) and keep data collection minimal by design.",
            "No online transmission or storage method is completely immune to risk, so please avoid entering passwords, API keys, private tokens, or confidential business information into any SEO tool input.",
        ],
    },
    {
        id: "your-choices",
        number: "07",
        title: "Your Choices & Rights",
        content: [
            "Since CWAD SEO Studio does not require account registration, you can stop using the tools or clear locally stored browser data at any time. Depending on your location (including under India's Digital Personal Data Protection Act, 2023 and applicable global privacy laws), you may also have the right to request access to, correction of, or deletion of any personal data you directly share with us.",
        ],
    },
    {
        id: "children",
        number: "08",
        title: "Children's Privacy",
        content: [
            "CWAD SEO Studio is built for web developers, marketers, and site owners and is not directed at children under 13. We do not knowingly collect personal information from children.",
        ],
    },
    {
        id: "changes",
        number: "09",
        title: "Changes to This Policy",
        content: [
            "We may update this Privacy Policy as we add new utilities, export options, or infrastructure providers. Any changes will be posted on this page with an updated revision date at the top.",
        ],
    },
];

function BrandSymbol() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 280 280"
            className="h-7 w-7 shrink-0"
            role="img"
            aria-label="CWAD SEO Studio"
        >
            <rect width="280" height="280" rx="60" fill="#3B82F6" />
            <line
                x1="86"
                y1="166"
                x2="40"
                y2="212"
                stroke="#FAFAFA"
                strokeWidth="20"
                strokeLinecap="round"
            />
            <circle
                cx="134"
                cy="118"
                r="66"
                fill="none"
                stroke="#FAFAFA"
                strokeWidth="18"
            />
            <rect
                x="100"
                y="128"
                width="18"
                height="28"
                rx="3"
                fill="#FAFAFA"
            />
            <rect
                x="126"
                y="112"
                width="18"
                height="44"
                rx="3"
                fill="#FAFAFA"
            />
            <rect x="152" y="94" width="18" height="62" rx="3" fill="#FAFAFA" />
            <path
                d="M94 112 L124 82 L144 98 L212 38"
                fill="none"
                stroke="#FAFAFA"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M188 36 L216 36 L216 64"
                fill="none"
                stroke="#FAFAFA"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <g
                fill="none"
                stroke="#FAFAFA"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <polyline points="190,216 176,228 190,240" />
                <line x1="210" y1="208" x2="200" y2="246" />
                <polyline points="220,216 234,228 220,240" />
            </g>
        </svg>
    );
}

export default function PrivacyPolicyPage() {
    return (
        <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 lg:py-12">
            {/* Top Bar */}
            <header className="flex items-center justify-between border-b pb-5">
                <Link href="/" className="inline-flex items-center gap-2.5">
                    <BrandSymbol />
                    <span className="text-sm font-semibold tracking-tight">
                        CWAD SEO Studio
                    </span>
                </Link>
                <Button  variant="outline" size="sm">
                    <Link href="/">
                        <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                        Back to Home
                    </Link>
                </Button>
            </header>

            {/* Page Heading */}
            <section className="space-y-4 border-b pb-8">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge
                        variant="outline"
                        className="gap-1.5 font-mono text-[10px] font-medium tracking-wider uppercase"
                    >
                        <ShieldCheck className="h-3 w-3 text-[#3B82F6]" />
                        Legal
                    </Badge>
                    <span className="text-muted-foreground font-mono text-xs">
                        Last updated: {LAST_UPDATED}
                    </span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Privacy Policy
                </h1>
                <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
                    Plain-language summary of how CWAD SEO Studio handles public
                    URLs, tool inputs, and browser preferences when you audit
                    and generate SEO assets.
                </p>
            </section>

            {/* Content Layout */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                {/* Sticky Table of Contents */}
                <aside className="lg:col-span-3">
                    <nav
                        aria-label="Privacy policy sections"
                        className="space-y-2 lg:sticky lg:top-8"
                    >
                        <p className="text-muted-foreground font-mono text-[10px] font-medium tracking-wider uppercase">
                            On This Page
                        </p>
                        <ul className="space-y-1 border-l">
                            {SECTIONS.map((section) => (
                                <li key={section.id}>
                                    <a
                                        href={`#${section.id}`}
                                        className="text-muted-foreground hover:text-foreground -ml-px block border-l border-transparent py-1 pl-3 text-xs transition-colors hover:border-[#3B82F6]"
                                    >
                                        <span className="mr-2 font-mono text-[10px]">
                                            {section.number}
                                        </span>
                                        {section.title}
                                    </a>
                                </li>
                            ))}
                            <li>
                                <a
                                    href="#contact"
                                    className="text-muted-foreground hover:text-foreground -ml-px block border-l border-transparent py-1 pl-3 text-xs transition-colors hover:border-[#3B82F6]"
                                >
                                    <span className="mr-2 font-mono text-[10px]">
                                        10
                                    </span>
                                    Contact
                                </a>
                            </li>
                        </ul>
                    </nav>
                </aside>

                {/* Policy Sections */}
                <main className="space-y-8 lg:col-span-9">
                    {SECTIONS.map((section) => (
                        <section
                            key={section.id}
                            id={section.id}
                            className="scroll-mt-8 space-y-3 border-b pb-8"
                        >
                            <div className="flex items-baseline gap-2.5">
                                <span className="font-mono text-xs font-semibold text-[#3B82F6]">
                                    {section.number}
                                </span>
                                <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                                    {section.title}
                                </h2>
                            </div>
                            <div className="space-y-3">
                                {section.content.map((paragraph, idx) => (
                                    <p
                                        key={idx}
                                        className="text-muted-foreground max-w-3xl text-sm leading-relaxed"
                                    >
                                        {paragraph}
                                    </p>
                                ))}
                            </div>
                        </section>
                    ))}

                    {/* Contact Section */}
                    <section
                        id="contact"
                        className="bg-card scroll-mt-8 space-y-4 rounded-lg border p-6"
                    >
                        <div className="flex items-baseline gap-2.5">
                            <span className="font-mono text-xs font-semibold text-[#3B82F6]">
                                10
                            </span>
                            <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                                Contact
                            </h2>
                        </div>
                        <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
                            If you have questions about this Privacy Policy or
                            how CWAD SEO Studio processes data, reach out
                            through CodeWithAjoyDas.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                            <a
                                href="https://codewithajoydas.in"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-foreground inline-flex items-center gap-1 rounded-md border px-3 py-1.5 font-mono transition-colors hover:border-[#3B82F6]"
                            >
                                codewithajoydas.in
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                            <span className="text-muted-foreground">
                                Nagaon, Assam, India
                            </span>
                        </div>
                    </section>
                </main>
            </div>

            {/* Footer */}
            <footer className="text-muted-foreground flex flex-col items-start justify-between gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                    <span>CWAD SEO Studio</span>
                    <Link
                        href="/"
                        className="hover:text-foreground transition-colors"
                    >
                        Home
                    </Link>
                    <Link
                        href="/privacy"
                        className="text-foreground transition-colors"
                    >
                        Privacy Policy
                    </Link>
                </div>
                <span className="font-mono">Built by CodeWithAjoyDas</span>
            </footer>
        </div>
    );
}
