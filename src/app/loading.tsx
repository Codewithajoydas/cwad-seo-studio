export default function Loading() {
    return (
        <div
            className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:py-12"
            role="status"
            aria-label="Loading CWAD SEO Studio"
        >
            {/* Top Bar Skeleton */}
            <div className="flex items-center justify-between border-b pb-5">
                <div className="flex items-center gap-2.5">
                    <div className="bg-muted h-7 w-7 animate-pulse rounded-md" />
                    <div className="bg-muted h-4 w-32 animate-pulse rounded" />
                </div>
                <div className="bg-muted h-8 w-20 animate-pulse rounded-md" />
            </div>

            {/* Hero Skeleton */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-7">
                    <div className="bg-muted h-3 w-48 animate-pulse rounded" />
                    <div className="space-y-2.5">
                        <div className="bg-muted h-9 w-4/5 animate-pulse rounded" />
                        <div className="bg-muted h-9 w-3/5 animate-pulse rounded" />
                    </div>
                    <div className="bg-muted h-4 w-full max-w-lg animate-pulse rounded" />
                    <div className="flex max-w-xl gap-2">
                        <div className="bg-muted h-10 flex-1 animate-pulse rounded-md" />
                        <div className="bg-muted h-10 w-28 animate-pulse rounded-md" />
                    </div>
                </div>

                <div className="lg:col-span-5">
                    <div className="bg-card space-y-4 rounded-lg border p-4">
                        <div className="bg-muted h-14 w-full animate-pulse rounded-md" />
                        <div className="bg-muted h-20 w-full animate-pulse rounded-md" />
                        <div className="space-y-2">
                            <div className="bg-muted h-9 w-full animate-pulse rounded" />
                            <div className="bg-muted h-9 w-full animate-pulse rounded" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Grid Skeleton */}
            <div className="bg-border grid grid-cols-1 gap-px overflow-hidden rounded-lg border sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="bg-background space-y-3 p-5">
                        <div className="bg-muted h-4 w-4 animate-pulse rounded" />
                        <div className="bg-muted h-4 w-28 animate-pulse rounded" />
                        <div className="bg-muted h-3 w-full animate-pulse rounded" />
                        <div className="bg-muted h-3 w-4/5 animate-pulse rounded" />
                    </div>
                ))}
            </div>

            <span className="sr-only">Loading...</span>
        </div>
    );
}
