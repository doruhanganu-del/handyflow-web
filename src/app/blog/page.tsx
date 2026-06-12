import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Badge } from "@/components/ui/Badge";
import { getPosts, getCategories } from "@/lib/wordpress";
import { withSeoOverride } from "@/lib/seo-data";
import { CalendarDays, ArrowRight } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/blog", {
    title: "Blog — Sfaturi pentru meseriași | HandyFlow",
    description:
      "Articole, ghiduri și sfaturi practice pentru meseriași independenți din România: ofertare, clienți, fiscalitate și creșterea afacerii.",
    alternates: { canonical: "/blog" },
  });
}

interface SearchParams {
  page?: string;
  categorie?: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { page: pageParam, categorie } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const [{ posts, totalPages }, categories] = await Promise.all([
    getPosts({ page, perPage: 9, categorySlug: categorie }),
    getCategories(),
  ]);

  const buildHref = (p: number) => {
    const sp = new URLSearchParams();
    if (categorie) sp.set("categorie", categorie);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `/blog?${qs}` : "/blog";
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <header className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Blog HandyFlow
          </h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Sfaturi practice pentru meseriași: cum faci oferte mai bune, cum
            atragi clienți și cum îți crești afacerea.
          </p>
        </header>

        {/* Category filter */}
        {categories.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            <Link
              href="/blog"
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                !categorie
                  ? "bg-blue-600 text-white"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-blue-300"
              }`}
            >
              Toate
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/blog?categorie=${c.slug}`}
                className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  categorie === c.slug
                    ? "bg-blue-600 text-white"
                    : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-blue-300"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}

        {/* Posts */}
        {posts.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            Niciun articol publicat încă. Revino curând!
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-gray-100 dark:bg-gray-700 overflow-hidden">
                  {post.featuredImage ? (
                    <Image
                      src={post.featuredImage.url}
                      alt={post.featuredImage.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-blue-200 dark:text-blue-900 text-5xl font-bold">
                      HF
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col gap-3 flex-1">
                  {post.categories[0] && (
                    <Badge variant="blue">{post.categories[0].name}</Badge>
                  )}
                  <h2 className="font-bold text-lg text-gray-900 dark:text-white leading-snug group-hover:text-blue-600 line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500 mt-auto pt-2">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatDate(post.date)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-12">
            {page > 1 && (
              <Link
                href={buildHref(page - 1)}
                className="min-h-[44px] px-5 flex items-center rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-blue-400"
              >
                ← Anterior
              </Link>
            )}
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Pagina {page} din {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={buildHref(page + 1)}
                className="min-h-[44px] px-5 flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
              >
                Următor <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
