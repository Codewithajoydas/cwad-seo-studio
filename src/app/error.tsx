"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("CWAD SEO Studio route error:", error);
    }, [error]);

    return (
        <div className="mx-auto flex min-h-[75vh] max-w-2xl flex-col justify-center px-4 py-12">
            <div className="bg-card space-y-6 rounded-lg border p-6 sm:p-8">
                <div className="flex items-center justify-between">
                    <Badge
                        variant="outline"
                        className="gap-1.5 font-mono text-[11px] font-medium tracking-wider uppercase"
                    >
                        <AlertTriangle className="h-3.5 w-3.5 text-[#3B82F6]" />
                        Runtime Error
                    </Badge>
                    {error.digest && (
                        <span className="text-muted-foreground font-mono text-[11px]">
                            ID: {error.digest}
                        </span>
                    )}
                </div>

                <div className="space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Something went wrong.
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        An unexpected error interrupted this page. Try reloading
                        the view, or return to the studio home page.
                    </p>
                </div>

                <div className="bg-muted/40 rounded-md border px-3.5 py-2.5 font-mono text-xs">
                    {error.message || "Unexpected application error."}
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        onClick={() => reset()}
                        className="bg-[#3B82F6] text-[#FAFAFA] hover:bg-[#2563EB]"
                    >
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Try Again
                    </Button>
                    <Button  variant="outline">
                        <Link href="/">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Home
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
