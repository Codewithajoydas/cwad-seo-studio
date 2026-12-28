export type SchemaFieldType = "text" | "textarea" | "url" | "number" | "date";

export interface SchemaFieldDef {
  key: string;
  label: string;
  type?: SchemaFieldType;
  placeholder?: string;
  helper?: string;
}

export interface SchemaContext {
  url: string;
  origin: string;
  siteName: string;
  title: string;
  description: string;
  image?: string;
  date?: string;
  ratingValue?: string;
  reviewCount?: string;
  price?: string;
  faqs?: { q: string; a: string }[];
  customValues: Record<string, Record<string, string>>;
}

export interface SchemaPreset {
  id: string;
  label: string;
  category: "Core" | "Content" | "Product & Local" | "Events & Jobs";
  fields: SchemaFieldDef[];
  build: (
    ctx: SchemaContext,
    values: Record<string, string>,
  ) => Record<string, unknown>;
}

const getVal = (
  values: Record<string, string> | undefined,
  key: string,
  fallback: string,
) => (values?.[key]?.trim() ? values[key].trim() : fallback);

export const GOOGLE_SCHEMA_GALLERY: SchemaPreset[] = [
  // ── CORE ────────────────────────────────────────────────────────────────
  {
    id: "website",
    label: "WebSite",
    category: "Core",
    fields: [
      { key: "name", label: "Site Name", placeholder: "CodeWithAjoyDas" },
      { key: "alternateName", label: "Alternate Name", placeholder: "CWAD" },
      {
        key: "searchUrl",
        label: "Search URL Template",
        type: "url",
        placeholder: "https://example.com/search?q={search_term_string}",
      },
    ],
    build: (ctx, v) => ({
      "@type": "WebSite",
      "@id": `${ctx.origin}/#website`,
      name: getVal(v, "name", ctx.siteName),
      alternateName: getVal(v, "alternateName", ""),
      url: ctx.origin,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: getVal(
            v,
            "searchUrl",
            `${ctx.origin}/search?q={search_term_string}`,
          ),
        },
        "query-input": "required name=search_term_string",
      },
    }),
  },
  {
    id: "organization",
    label: "Organization",
    category: "Core",
    fields: [
      {
        key: "name",
        label: "Organization Name",
        placeholder: "CodeWithAjoyDas",
      },
      {
        key: "logo",
        label: "Logo URL",
        type: "url",
        placeholder: "https://example.com/logo.png",
      },
      {
        key: "sameAs",
        label: "Social Profiles (comma-separated)",
        type: "textarea",
        placeholder: "https://github.com/username, https://x.com/username",
      },
      {
        key: "contactEmail",
        label: "Contact Email",
        placeholder: "hello@example.com",
      },
    ],
    build: (ctx, v) => {
      const sameAs = getVal(v, "sameAs", "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const email = getVal(v, "contactEmail", "");
      return {
        "@type": "Organization",
        "@id": `${ctx.origin}/#organization`,
        name: getVal(v, "name", ctx.siteName),
        url: ctx.origin,
        logo: {
          "@type": "ImageObject",
          url: getVal(v, "logo", ctx.image || `${ctx.origin}/logo.png`),
        },
        ...(sameAs.length > 0 ? { sameAs } : {}),
        ...(email
          ? {
              contactPoint: {
                "@type": "ContactPoint",
                email,
                contactType: "customer support",
              },
            }
          : {}),
      };
    },
  },
  {
    id: "breadcrumb",
    label: "BreadcrumbList",
    category: "Core",
    fields: [
      {
        key: "customTrail",
        label: "Custom Breadcrumb Labels (comma-separated, optional)",
        placeholder: "Home, Articles, LocalStorage Guide",
        helper: "Leave blank to auto-generate from the current Page URL.",
      },
    ],
    build: (ctx, v) => {
      let segments: string[] = [];
      try {
        segments = new URL(ctx.url).pathname.split("/").filter(Boolean);
      } catch {
        segments = [];
      }
      const customLabels = getVal(v, "customTrail", "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const items =
        customLabels.length > 0
          ? customLabels.map((name, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name,
              item:
                i === 0
                  ? ctx.origin
                  : `${ctx.origin}/${segments.slice(0, i).join("/")}`,
            }))
          : [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: ctx.origin,
              },
              ...segments.map((seg, i) => ({
                "@type": "ListItem",
                position: i + 2,
                name: seg.replace(/-/g, " "),
                item: `${ctx.origin}/${segments.slice(0, i + 1).join("/")}`,
              })),
            ];

      return {
        "@type": "BreadcrumbList",
        itemListElement: items,
      };
    },
  },

  // ── CONTENT ─────────────────────────────────────────────────────────────
  {
    id: "article",
    label: "Article",
    category: "Content",
    fields: [
      { key: "headline", label: "Headline", placeholder: "Article headline" },
      { key: "authorName", label: "Author Name", placeholder: "Ajoy Das" },
      {
        key: "authorUrl",
        label: "Author URL",
        type: "url",
        placeholder: "https://codewithajoydas.in",
      },
      {
        key: "datePublished",
        label: "Date Published (ISO)",
        placeholder: "2026-12-28T09:00:00+05:30",
      },
      {
        key: "dateModified",
        label: "Date Modified (ISO)",
        placeholder: "2026-12-28T12:00:00+05:30",
      },
      {
        key: "image",
        label: "Cover Image URL",
        type: "url",
        placeholder: "https://example.com/og-image.png",
      },
    ],
    build: (ctx, v) => ({
      "@type": "Article",
      mainEntityOfPage: { "@type": "WebPage", "@id": ctx.url },
      headline: getVal(v, "headline", ctx.title),
      description: ctx.description,
      image: [getVal(v, "image", ctx.image || `${ctx.origin}/og-image.png`)],
      datePublished: getVal(
        v,
        "datePublished",
        ctx.date || "2026-12-28T09:00:00+05:30",
      ),
      dateModified: getVal(
        v,
        "dateModified",
        ctx.date || "2026-12-28T09:00:00+05:30",
      ),
      author: [
        {
          "@type": "Person",
          name: getVal(v, "authorName", ctx.siteName),
          url: getVal(v, "authorUrl", ctx.origin),
        },
      ],
      publisher: {
        "@type": "Organization",
        name: ctx.siteName,
        logo: {
          "@type": "ImageObject",
          url: `${ctx.origin}/logo.png`,
        },
      },
    }),
  },
  {
    id: "faq",
    label: "FAQPage",
    category: "Content",
    fields: [],
    build: (ctx) => ({
      "@type": "FAQPage",
      mainEntity: (ctx.faqs || []).map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    }),
  },
  {
    id: "video",
    label: "VideoObject",
    category: "Content",
    fields: [
      {
        key: "name",
        label: "Video Title",
        placeholder: "LocalStorage Tutorial",
      },
      {
        key: "thumbnailUrl",
        label: "Thumbnail URL",
        type: "url",
        placeholder: "https://example.com/thumb.jpg",
      },
      {
        key: "uploadDate",
        label: "Upload Date (ISO)",
        placeholder: "2026-12-28T08:00:00+05:30",
      },
      {
        key: "duration",
        label: "Duration (ISO 8601)",
        placeholder: "PT12M30S",
      },
      {
        key: "embedUrl",
        label: "Embed URL",
        type: "url",
        placeholder: "https://www.youtube.com/embed/VIDEO_ID",
      },
    ],
    build: (ctx, v) => ({
      "@type": "VideoObject",
      name: getVal(v, "name", ctx.title),
      description: ctx.description,
      thumbnailUrl: [
        getVal(v, "thumbnailUrl", ctx.image || `${ctx.origin}/og-image.png`),
      ],
      uploadDate: getVal(v, "uploadDate", "2026-12-28T08:00:00+05:30"),
      duration: getVal(v, "duration", "PT10M00S"),
      contentUrl: ctx.url,
      ...(getVal(v, "embedUrl", "")
        ? { embedUrl: getVal(v, "embedUrl", "") }
        : {}),
    }),
  },
  {
    id: "course",
    label: "Course",
    category: "Content",
    fields: [
      {
        key: "name",
        label: "Course Title",
        placeholder: "JavaScript Browser APIs",
      },
      {
        key: "providerName",
        label: "Provider Name",
        placeholder: "CodeWithAjoyDas",
      },
      { key: "courseMode", label: "Course Mode", placeholder: "online" },
    ],
    build: (ctx, v) => ({
      "@type": "Course",
      name: getVal(v, "name", ctx.title),
      description: ctx.description,
      provider: {
        "@type": "Organization",
        name: getVal(v, "providerName", ctx.siteName),
        sameAs: ctx.origin,
      },
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: getVal(v, "courseMode", "online"),
      },
    }),
  },
  {
    id: "profile",
    label: "ProfilePage",
    category: "Content",
    fields: [
      { key: "personName", label: "Person Name", placeholder: "Ajoy Das" },
      {
        key: "jobTitle",
        label: "Job Title",
        placeholder: "Full-Stack Developer",
      },
      {
        key: "image",
        label: "Avatar URL",
        type: "url",
        placeholder: "https://example.com/avatar.jpg",
      },
      {
        key: "sameAs",
        label: "Social URLs (comma-separated)",
        type: "textarea",
        placeholder: "https://github.com/Codewithajoydas",
      },
    ],
    build: (ctx, v) => {
      const sameAs = getVal(v, "sameAs", "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      return {
        "@type": "ProfilePage",
        dateCreated: ctx.date || "2026-12-28T09:00:00+05:30",
        mainEntity: {
          "@type": "Person",
          name: getVal(v, "personName", ctx.siteName),
          jobTitle: getVal(v, "jobTitle", "Software Developer"),
          description: ctx.description,
          url: ctx.origin,
          image: getVal(v, "image", ctx.image || `${ctx.origin}/avatar.png`),
          ...(sameAs.length > 0 ? { sameAs } : {}),
        },
      };
    },
  },
  {
    id: "recipe",
    label: "Recipe",
    category: "Content",
    fields: [
      { key: "name", label: "Recipe Name", placeholder: "Masala Chai" },
      { key: "prepTime", label: "Prep Time (ISO)", placeholder: "PT5M" },
      { key: "cookTime", label: "Cook Time (ISO)", placeholder: "PT10M" },
      {
        key: "ingredients",
        label: "Ingredients (comma-separated)",
        type: "textarea",
        placeholder: "2 cups water, 1 cup milk, tea leaves",
      },
      {
        key: "steps",
        label: "Instructions (one per line)",
        type: "textarea",
        placeholder: "Boil water.\nAdd tea leaves and spices.",
      },
    ],
    build: (ctx, v) => ({
      "@type": "Recipe",
      name: getVal(v, "name", ctx.title),
      description: ctx.description,
      image: [ctx.image || `${ctx.origin}/og-image.png`],
      author: { "@type": "Person", name: ctx.siteName },
      prepTime: getVal(v, "prepTime", "PT15M"),
      cookTime: getVal(v, "cookTime", "PT30M"),
      recipeIngredient: getVal(v, "ingredients", "Ingredient 1, Ingredient 2")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      recipeInstructions: getVal(v, "steps", "Step 1 description.")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((text) => ({ "@type": "HowToStep", text })),
    }),
  },

  // ── PRODUCT & LOCAL ─────────────────────────────────────────────────────
  {
    id: "software",
    label: "SoftwareApplication",
    category: "Product & Local",
    fields: [
      {
        key: "applicationCategory",
        label: "Category",
        placeholder: "DeveloperApplication",
      },
      {
        key: "operatingSystem",
        label: "Operating System",
        placeholder: "Web, Android, Windows",
      },
      { key: "currency", label: "Currency", placeholder: "USD" },
    ],
    build: (ctx, v) => ({
      "@type": "SoftwareApplication",
      name: ctx.title,
      url: ctx.url,
      description: ctx.description,
      applicationCategory: getVal(
        v,
        "applicationCategory",
        "DeveloperApplication",
      ),
      operatingSystem: getVal(v, "operatingSystem", "Web"),
      offers: {
        "@type": "Offer",
        price:
          !ctx.price || ctx.price.toLowerCase() === "free" ? "0" : ctx.price,
        priceCurrency: getVal(v, "currency", "USD"),
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: Number(ctx.ratingValue) || 4.9,
        reviewCount: Number(ctx.reviewCount) || 128,
      },
    }),
  },
  {
    id: "product",
    label: "Product",
    category: "Product & Local",
    fields: [
      { key: "brand", label: "Brand Name", placeholder: "CodeWithAjoyDas" },
      { key: "sku", label: "SKU (optional)", placeholder: "PROD-001" },
      { key: "currency", label: "Currency", placeholder: "INR" },
    ],
    build: (ctx, v) => ({
      "@type": "Product",
      name: ctx.title,
      description: ctx.description,
      image: [ctx.image || `${ctx.origin}/og-image.png`],
      brand: { "@type": "Brand", name: getVal(v, "brand", ctx.siteName) },
      ...(getVal(v, "sku", "") ? { sku: getVal(v, "sku", "") } : {}),
      offers: {
        "@type": "Offer",
        url: ctx.url,
        priceCurrency: getVal(v, "currency", "USD"),
        price:
          !ctx.price || ctx.price.toLowerCase() === "free" ? "0" : ctx.price,
        availability: "https://schema.org/InStock",
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: Number(ctx.ratingValue) || 4.9,
        reviewCount: Number(ctx.reviewCount) || 128,
      },
    }),
  },
  {
    id: "local-business",
    label: "LocalBusiness",
    category: "Product & Local",
    fields: [
      { key: "street", label: "Street Address", placeholder: "Station Road" },
      { key: "city", label: "City", placeholder: "Nagaon" },
      { key: "region", label: "State / Region", placeholder: "Assam" },
      { key: "postalCode", label: "Postal Code", placeholder: "782001" },
      { key: "country", label: "Country Code", placeholder: "IN" },
      {
        key: "telephone",
        label: "Phone Number",
        placeholder: "+91-XXXXXXXXXX",
      },
    ],
    build: (ctx, v) => ({
      "@type": "LocalBusiness",
      name: ctx.siteName,
      url: ctx.origin,
      image: ctx.image || `${ctx.origin}/og-image.png`,
      ...(getVal(v, "telephone", "")
        ? { telephone: getVal(v, "telephone", "") }
        : {}),
      address: {
        "@type": "PostalAddress",
        streetAddress: getVal(v, "street", ""),
        addressLocality: getVal(v, "city", "Nagaon"),
        addressRegion: getVal(v, "region", "Assam"),
        postalCode: getVal(v, "postalCode", ""),
        addressCountry: getVal(v, "country", "IN"),
      },
    }),
  },

  // ── EVENTS & JOBS ───────────────────────────────────────────────────────
  {
    id: "event",
    label: "Event",
    category: "Events & Jobs",
    fields: [
      { key: "name", label: "Event Name", placeholder: "Live Coding Workshop" },
      {
        key: "startDate",
        label: "Start Date (ISO)",
        placeholder: "2027-01-15T10:00:00+05:30",
      },
      {
        key: "endDate",
        label: "End Date (ISO)",
        placeholder: "2027-01-15T12:00:00+05:30",
      },
      {
        key: "locationUrl",
        label: "Virtual Event URL",
        type: "url",
        placeholder: "https://example.com/live",
      },
    ],
    build: (ctx, v) => ({
      "@type": "Event",
      name: getVal(v, "name", ctx.title),
      description: ctx.description,
      startDate: getVal(v, "startDate", "2027-01-15T10:00:00+05:30"),
      endDate: getVal(v, "endDate", "2027-01-15T12:00:00+05:30"),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
      location: {
        "@type": "VirtualLocation",
        url: getVal(v, "locationUrl", ctx.url),
      },
    }),
  },
  {
    id: "job",
    label: "JobPosting",
    category: "Events & Jobs",
    fields: [
      {
        key: "title",
        label: "Job Title",
        placeholder: "Frontend Developer (Next.js)",
      },
      {
        key: "datePosted",
        label: "Date Posted (YYYY-MM-DD)",
        placeholder: "2026-12-28",
      },
      {
        key: "validThrough",
        label: "Valid Through (ISO)",
        placeholder: "2027-02-28T23:59:59+05:30",
      },
      {
        key: "employmentType",
        label: "Employment Type",
        placeholder: "FULL_TIME",
      },
    ],
    build: (ctx, v) => ({
      "@type": "JobPosting",
      title: getVal(v, "title", ctx.title),
      description: ctx.description,
      datePosted: getVal(v, "datePosted", "2026-12-28"),
      validThrough: getVal(v, "validThrough", "2027-02-28T23:59:59+05:30"),
      employmentType: getVal(v, "employmentType", "FULL_TIME"),
      hiringOrganization: {
        "@type": "Organization",
        name: ctx.siteName,
        sameAs: ctx.origin,
      },
      jobLocationType: "TELECOMMUTE",
    }),
  },
];

export function buildJsonLdGraph(
  selectedIds: string[],
  ctx: SchemaContext,
): string {
  const graph = GOOGLE_SCHEMA_GALLERY.filter((p) =>
    selectedIds.includes(p.id),
  ).map((p) => p.build(ctx, ctx.customValues[p.id] || {}));

  return `<script type="application/ld+json">\n${JSON.stringify(
    { "@context": "https://schema.org", "@graph": graph },
    null,
    2,
  )}\n</script>`;
}
