/**
 * Structured-data (JSON-LD) helpers for SEO. Builders return plain schema.org
 * objects; <JsonLd> renders them into a <script type="application/ld+json">.
 */
import { slugify } from "@/lib/trades";

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://www.handyflow.ro").replace(/\/$/, "");

export const ORG = {
  name: "HandyFlow",
  url: SITE_URL,
  logo: `${SITE_URL}/handyflow-logo.png`,
  description:
    "Directorul de meseriași din România. Găsește electricieni, instalatori, constructori și alți specialiști verificați în orașul tău.",
};

function abs(url: string): string {
  return url.startsWith("http") ? url : `${SITE_URL}${url}`;
}

export const BRAND = "HandyFlow";

/** "[Page name] - HandyFlow" */
export function pageTitle(name: string): string {
  return `${name} - ${BRAND}`;
}

/** Trim a meta description to <= 135 characters (whole, with ellipsis). */
export function clampDesc(input: string, max = 135): string {
  const s = input.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  return s.slice(0, max - 1).replace(/\s+\S*$/, "").trimEnd() + "…";
}

/** "Localitate, Județ" — dedups when identical, or when the name already embeds
 *  the county (e.g. "Bucuresti - Sectorul 4" stays as-is, not "..., București"). */
export function placeLabel(name?: string | null, county?: string | null): string {
  const n = (name ?? "").trim();
  const c = (county ?? "").trim();
  if (!c || c === n) return n;
  const ns = slugify(n);
  const cs = slugify(c);
  if (ns === cs || ns.startsWith(`${cs}-`)) return n;
  return `${n}, ${c}`;
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: ORG.name,
    url: ORG.url,
    logo: ORG.logo,
    description: ORG.description,
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: ORG.name,
    url: ORG.url,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/cauta?meserii={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.url),
    })),
  };
}

/** ItemList of directory entries (URLs), e.g. professionals on a listing page. */
export function itemListSchema(name: string, urls: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: urls.length,
    itemListElement: urls.map((u, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: abs(u),
    })),
  };
}

export function articleSchema(post: {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  image?: string | null;
  author?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    mainEntityOfPage: { "@type": "WebPage", "@id": abs(post.url) },
    url: abs(post.url),
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    ...(post.image ? { image: [post.image] } : {}),
    author: { "@type": post.author ? "Person" : "Organization", name: post.author || ORG.name },
    publisher: {
      "@type": "Organization",
      name: ORG.name,
      logo: { "@type": "ImageObject", url: ORG.logo },
    },
  };
}

/** FAQPage schema from a list of question/answer pairs. */
export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

/** Renders one or more JSON-LD objects. */
export function JsonLd({ data }: { data: object | object[] }) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }}
        />
      ))}
    </>
  );
}
