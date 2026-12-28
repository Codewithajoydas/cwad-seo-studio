export interface GeoCheckItem {
  id: string;
  title?: string;
  status: "pass" | "warn" | "fail";
  weight?: number;
  message?: string;
  recommendation?: string;
  [key: string]: unknown;
}

export interface PageGeoAudit {
  url: string;
  path: string;
  status: number;
  score: number;
  checks: GeoCheckItem[];
  extractedMeta: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    canonical: string;
  };
}

export interface SiteCrawlReport {
  origin: string;
  totalDiscovered: number;
  auditedCount: number;
  averageScore: number;
  siteFiles: {
    hasRobots: boolean;
    hasSitemap: boolean;
    hasLlmsTxt: boolean;
  };
  pages: PageGeoAudit[];
}
