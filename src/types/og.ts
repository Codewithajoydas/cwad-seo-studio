export type OgTheme = "dark-minimal" | "brand-bold" | "gradient-mesh";

export interface OgData {
  url: string;
  siteName: string;
  title: string;
  description: string;
  image: string;
  handle: string;
  theme: OgTheme;
  accentColor: string;
}
