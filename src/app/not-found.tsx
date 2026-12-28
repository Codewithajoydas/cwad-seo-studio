import Link from "next/link";
import { ArrowLeft, ArrowRight, FileQuestion, ScanSearch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const QUICK_LINKS = [
  { label: "Full-Site Crawler", href: "/audit" },
  { label: "SERP Simulator", href: "/serp" },
  { label: "OG Image Studio", href: "/og-studio" },
  { label: "Code Export Center", href: "/export" },
];

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[75vh] max-w-2xl flex-col justify-center px-4 py-12">
      <div className="bg-card space-y-6 rounded-lg border p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <Badge
            variant="outline"
            className="gap-1.5 font-mono text-[11px] font-medium tracking-wider uppercase"
          >
            <FileQuestion className="h-3.5 w-3.5 text-[#3B82F6]" />
            404 Not Found
          </Badge>
          <span className="text-muted-foreground font-mono text-xs">
            HTTP 404
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            This route could not be indexed.
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            The page you are looking for was moved, renamed, or does not exist
            in CWAD SEO Studio.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            
            className="bg-[#3B82F6] text-[#FAFAFA] hover:bg-[#2563EB]"
          >
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button  variant="outline">
            <Link href="/audit">
              <ScanSearch className="mr-2 h-4 w-4" />
              Run an Audit
            </Link>
          </Button>
        </div>

        <div className="space-y-2.5 border-t pt-5">
          <p className="text-muted-foreground font-mono text-[10px] font-medium tracking-wider uppercase">
            Quick Links
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:bg-muted/50 group flex items-center justify-between rounded-md border px-3 py-2 text-xs font-medium transition-colors"
              >
                <span>{item.label}</span>
                <ArrowRight className="text-muted-foreground h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-[#3B82F6]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}