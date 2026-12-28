import { Suspense } from "react";
import { GeoCrawler } from "@/components/audit/geo-crawler";

export default function AuditPage() {
    return (
        <Suspense
            fallback={
                <div className="text-muted-foreground p-6 text-sm">
                    Loading SEO & GEO Crawler...
                </div>
            }
        >
            <GeoCrawler />
        </Suspense>
    );
}
