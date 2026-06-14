/**
 * WordPress headless CMS data layer (REST API).
 *
 * Source: https://cms.handyflow.ro/wp-json/wp/v2 (set via WORDPRESS_API_URL).
 * We use the native REST API with `_embed` so a single request also returns
 * featured media, author and taxonomy terms — no WPGraphQL plugin required.
 *
 * All fetches are cached and revalidated on an interval (ISR), so the public
 * site stays fast and WordPress is not hit on every request.
 */

const API_URL = process.env.WORDPRESS_API_URL;

// Revalidate CMS content every 5 minutes.
const REVALIDATE_SECONDS = 300;

// Author slugs hidden everywhere (admin/service accounts — never shown as authors).
const HIDDEN_AUTHOR_SLUGS = new Set(["admin"]);

export interface WPRenderedField {
  rendered: string;
  protected?: boolean;
}

export interface WPMedia {
  source_url: string;
  alt_text: string;
  media_details?: {
    width: number;
    height: number;
    sizes?: Record<string, { source_url: string; width: number; height: number }>;
  };
}

export interface WPTerm {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
}

export interface WPAuthor {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  avatar_urls?: Record<string, string>;
}

export interface Author {
  id: number;
  name: string;
  slug: string;
  description: string;
  avatar: string | null;
}

export interface WPPost {
  id: number;
  slug: string;
  date: string;
  modified: string;
  link: string;
  title: WPRenderedField;
  content: WPRenderedField;
  excerpt: WPRenderedField;
  featured_media: number;
  categories: number[];
  _embedded?: {
    "wp:featuredmedia"?: WPMedia[];
    author?: WPAuthor[];
    "wp:term"?: WPTerm[][];
  };
}

export interface WPPage {
  id: number;
  slug: string;
  title: WPRenderedField;
  content: WPRenderedField;
  modified: string;
  acf?: Record<string, unknown>;
}

/** Normalized post shape for the UI — flattens the embedded data. */
export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  modified: string;
  author: string | null;
  authorSlug: string | null;
  categories: { name: string; slug: string }[];
  tags: { name: string; slug: string }[];
  featuredImage: { url: string; alt: string; width?: number; height?: number } | null;
}

function assertConfigured(): string {
  if (!API_URL || API_URL.includes("your-wordpress-site")) {
    throw new Error(
      "WORDPRESS_API_URL is not configured. Set it in .env.local (e.g. https://cms.handyflow.ro/wp-json/wp/v2)."
    );
  }
  return API_URL;
}

async function wpFetch<T>(
  path: string,
  params: Record<string, string | number | undefined> = {}
): Promise<{ data: T; total: number; totalPages: number }> {
  const base = assertConfigured();
  const url = new URL(`${base}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const res = await fetch(url.toString(), {
    next: { revalidate: REVALIDATE_SECONDS, tags: ["wordpress"] },
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`WordPress request failed (${res.status}) for ${url.pathname}`);
  }

  const data = (await res.json()) as T;
  return {
    data,
    total: Number(res.headers.get("X-WP-Total") ?? 0),
    totalPages: Number(res.headers.get("X-WP-TotalPages") ?? 1),
  };
}

function decodeEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&#0?38;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#8217;/g, "’")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&hellip;/g, "…")
    .replace(/&nbsp;/g, " ");
}

/** Strip HTML tags and decode entities — for plain-text excerpts/meta descriptions. */
export function toPlainText(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}

function normalizePost(post: WPPost): BlogPost {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  const terms = post._embedded?.["wp:term"]?.flat() ?? [];
  const rawAuthorSlug = post._embedded?.author?.[0]?.slug ?? null;
  const authorHidden = !!rawAuthorSlug && HIDDEN_AUTHOR_SLUGS.has(rawAuthorSlug);

  return {
    id: post.id,
    slug: post.slug,
    title: decodeEntities(post.title.rendered),
    excerpt: toPlainText(post.excerpt.rendered),
    content: post.content.rendered,
    date: post.date,
    modified: post.modified,
    author: authorHidden ? null : post._embedded?.author?.[0]?.name ?? null,
    authorSlug: authorHidden ? null : rawAuthorSlug,
    categories: terms
      .filter((t) => t.taxonomy === "category")
      .map((t) => ({ name: decodeEntities(t.name), slug: t.slug })),
    tags: terms
      .filter((t) => t.taxonomy === "post_tag")
      .map((t) => ({ name: decodeEntities(t.name), slug: t.slug })),
    featuredImage: media?.source_url
      ? {
          url: media.source_url,
          alt: decodeEntities(media.alt_text || decodeEntities(post.title.rendered)),
          width: media.media_details?.width,
          height: media.media_details?.height,
        }
      : null,
  };
}

export interface GetPostsOptions {
  page?: number;
  perPage?: number;
  search?: string;
  categorySlug?: string;
  tagSlug?: string;
  author?: number;
}

export async function getPosts(
  options: GetPostsOptions = {}
): Promise<{ posts: BlogPost[]; total: number; totalPages: number }> {
  const { page = 1, perPage = 9, search, categorySlug, tagSlug, author } = options;

  let categoryId: number | undefined;
  if (categorySlug) {
    const cat = (await getCategories()).find((c) => c.slug === categorySlug);
    if (!cat) return { posts: [], total: 0, totalPages: 0 };
    categoryId = cat.id;
  }

  let tagId: number | undefined;
  if (tagSlug) {
    const tag = await getTagBySlug(tagSlug);
    if (!tag) return { posts: [], total: 0, totalPages: 0 };
    tagId = tag.id;
  }

  const { data, total, totalPages } = await wpFetch<WPPost[]>("/posts", {
    _embed: 1,
    page,
    per_page: perPage,
    search,
    categories: categoryId,
    tags: tagId,
    author,
    orderby: "date",
    order: "desc",
  });

  return { posts: data.map(normalizePost), total, totalPages };
}

/** All authors with published posts (WordPress only exposes those publicly). */
export async function getAuthors(): Promise<Author[]> {
  try {
    const { data } = await wpFetch<WPAuthor[]>("/users", {
      per_page: 100,
      _fields: "id,name,slug,description,avatar_urls",
    });
    return data.filter((a) => !HIDDEN_AUTHOR_SLUGS.has(a.slug ?? "")).map(normalizeAuthor);
  } catch {
    return [];
  }
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  if (HIDDEN_AUTHOR_SLUGS.has(slug)) return null;
  try {
    const { data } = await wpFetch<WPAuthor[]>("/users", {
      slug,
      _fields: "id,name,slug,description,avatar_urls",
    });
    return data.length ? normalizeAuthor(data[0]) : null;
  } catch {
    return null;
  }
}

function normalizeAuthor(a: WPAuthor): Author {
  return {
    id: a.id,
    name: decodeEntities(a.name),
    slug: a.slug ?? "",
    description: a.description ? toPlainText(a.description) : "",
    avatar: a.avatar_urls?.["96"] ?? a.avatar_urls?.["48"] ?? a.avatar_urls?.["24"] ?? null,
  };
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const { data } = await wpFetch<WPPost[]>("/posts", { slug, _embed: 1 });
  return data.length ? normalizePost(data[0]) : null;
}

/** All published post slugs — used for sitemap and static params. */
export async function getAllPostSlugs(): Promise<{ slug: string; modified: string }[]> {
  const { data } = await wpFetch<Pick<WPPost, "slug" | "modified">[]>("/posts", {
    per_page: 100,
    _fields: "slug,modified",
    orderby: "date",
    order: "desc",
  });
  return data.map((p) => ({ slug: p.slug, modified: p.modified }));
}

export interface WPCategory {
  id: number;
  name: string;
  slug: string;
  count: number;
}

export async function getCategories(): Promise<WPCategory[]> {
  const { data } = await wpFetch<WPCategory[]>("/categories", {
    per_page: 100,
    hide_empty: "true",
    _fields: "id,name,slug,count",
  });
  return data
    .filter((c) => c.count > 0)
    .map((c) => ({ ...c, name: decodeEntities(c.name) }));
}

export async function getCategoryBySlug(slug: string): Promise<WPCategory | null> {
  const { data } = await wpFetch<WPCategory[]>("/categories", {
    slug,
    _fields: "id,name,slug,count",
  });
  return data.length ? { ...data[0], name: decodeEntities(data[0].name) } : null;
}

/** Tag (post_tag taxonomy) shape — mirrors WPCategory. */
export interface WPTag {
  id: number;
  name: string;
  slug: string;
  count: number;
}

export async function getTags(): Promise<WPTag[]> {
  const { data } = await wpFetch<WPTag[]>("/tags", {
    per_page: 100,
    hide_empty: "true",
    _fields: "id,name,slug,count",
  });
  return data
    .filter((t) => t.count > 0)
    .map((t) => ({ ...t, name: decodeEntities(t.name) }));
}

export async function getTagBySlug(slug: string): Promise<WPTag | null> {
  const { data } = await wpFetch<WPTag[]>("/tags", {
    slug,
    _fields: "id,name,slug,count",
  });
  return data.length ? { ...data[0], name: decodeEntities(data[0].name) } : null;
}

export async function getPageBySlug(slug: string): Promise<WPPage | null> {
  const { data } = await wpFetch<WPPage[]>("/pages", { slug });
  return data.length ? data[0] : null;
}

/**
 * Rendered HTML of a WordPress Page by slug — for editable content blocks
 * embedded into otherwise code-driven pages (homepage, per-trade listings).
 * Returns null if the page doesn't exist or WordPress is unreachable, so the
 * caller can simply omit the section. Cached/revalidated via ISR like all
 * WordPress reads here, so edits in wp-admin appear within ~5 minutes.
 */
/**
 * Normalize WordPress asset URLs (images, etc.) to the CMS host. Headless WP
 * often emits root-relative (`/wp-content/...`) or front-end-domain URLs that
 * 404 on the Next.js site; rewrite them to the actual WordPress origin so images
 * load. Absolute CMS URLs are left untouched.
 */
function rewriteWpAssetUrls(html: string): string {
  if (!API_URL) return html;
  let cmsOrigin: string;
  try {
    cmsOrigin = new URL(API_URL).origin;
  } catch {
    return html;
  }
  let out = html;
  const siteOrigin = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  if (siteOrigin && siteOrigin !== cmsOrigin) {
    out = out.split(`${siteOrigin}/wp-content`).join(`${cmsOrigin}/wp-content`);
    out = out.split(`${siteOrigin}/wp-includes`).join(`${cmsOrigin}/wp-includes`);
  }
  // Root-relative refs (covers src and each srcset entry).
  out = out.replace(/(["'\s])\/wp-(content|includes)/g, `$1${cmsOrigin}/wp-$2`);
  return out;
}

export async function getPageHtml(slug: string): Promise<string | null> {
  try {
    const page = await getPageBySlug(slug);
    const html = page?.content?.rendered?.trim();
    return html ? rewriteWpAssetUrls(html) : null;
  } catch {
    return null;
  }
}

/**
 * ACF custom fields of a WordPress Page by slug. Requires the field group to
 * have "Show in REST API" enabled in ACF. Returns null if the page is missing,
 * ACF isn't installed, or WordPress is unreachable, so callers can fall back.
 */
export async function getPageAcf(slug: string): Promise<Record<string, unknown> | null> {
  try {
    const { data } = await wpFetch<{ slug: string; acf?: Record<string, unknown> }[]>(
      "/pages",
      { slug, _fields: "slug,acf" }
    );
    return data.length ? data[0].acf ?? null : null;
  } catch {
    return null;
  }
}

/**
 * ACF custom fields of a WordPress Post by slug — same shape and caveats as
 * getPageAcf, but for blog posts (so articles can carry editable content blocks).
 */
export async function getPostAcf(slug: string): Promise<Record<string, unknown> | null> {
  try {
    const { data } = await wpFetch<{ slug: string; acf?: Record<string, unknown> }[]>(
      "/posts",
      { slug, _fields: "slug,acf" }
    );
    return data.length ? data[0].acf ?? null : null;
  } catch {
    return null;
  }
}
