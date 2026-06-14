import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Badge } from "@/components/ui/Badge";
import { getCategories, getCategoryBySlug, getPosts } from "@/lib/wordpress";
import { JsonLd, breadcrumbSchema, clampDesc, SITE_URL } from "@/lib/seo";
import { withSeoOverride } from "@/lib/seo-data";
import { CalendarDays, ArrowRight, ChevronLeft } from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

// Pre-render known categories at build time; new ones generate on-demand (ISR).
export async function generateStaticParams() {
  try {
    const cats = await getCategories();
    return cats.map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Categorie negăsită - HandyFlow", robots: { index: false, follow: false } };

  const description = clampDesc(
    `Articole din categoria „${category.name}” pe blogul HandyFlow: sfaturi practice pentru meseriași și clienți.`
  );
  return withSeoOverride(`/blog-category/${slug}`, {
    title: `${category.name} - Blog HandyFlow`,
    description,
    alternates: { canonical: `/blog-category/${slug}` },
    openGraph: { type: "website", title: `${category.name} - Blog HandyFlow`, description, url: `${SITE_URL}/blog-category/${slug}` },
  });
}

export default async function BlogCategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const { posts, totalPages } = await getPosts({ page, perPage: 9, categorySlug: slug });

  const buildHref = (p: number) => (p > 1 ? `/blog-category/${slug}?page=${p}` : `/blog-category/${slug}`);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Blog", url: "/blog" },
            { name: category.name, url: `/blog-category/${slug}` },
          ]),
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 mb-6 min-h-[44px]"
        >
          <ChevronLeft className="h-4 w-4" /> Înapoi la blog
        </Link>

        <header className="mb-10">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">Categorie</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">{category.name}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            {category.count} {category.count === 1 ? "articol" : "articole"} pe acest subiect.
          </p>
        </header>

        {posts.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            Niciun articol în această categorie încă.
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
                  {post.categories[0] && <Badge variant="blue">{post.categories[0].name}</Badge>}
                  <h2 className="font-bold text-lg text-gray-900 dark:text-white leading-snug group-hover:text-blue-600 line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">{post.excerpt}</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500 mt-auto pt-2">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatDate(post.date)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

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
