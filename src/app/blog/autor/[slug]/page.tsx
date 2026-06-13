import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Badge } from "@/components/ui/Badge";
import { getAuthorBySlug, getPosts } from "@/lib/wordpress";
import { JsonLd, breadcrumbSchema, clampDesc, SITE_URL } from "@/lib/seo";
import { CalendarDays } from "lucide-react";

// Render per request so hidden/removed authors always resolve to 404 (no stale ISR cache).
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) return { title: "Pagină negăsită - HandyFlow", robots: { index: false, follow: false } };
  return {
    title: `${author.name} - Autor pe blogul HandyFlow`,
    description: clampDesc(
      author.description || `Articole scrise de ${author.name} pe blogul HandyFlow: sfaturi pentru meseriași și clienți.`
    ),
    alternates: { canonical: `/blog/autor/${slug}` },
  };
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) notFound();

  const { posts } = await getPosts({ author: author.id, perPage: 24 });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Person",
            name: author.name,
            url: `${SITE_URL}/blog/autor/${slug}`,
            ...(author.avatar ? { image: author.avatar } : {}),
            ...(author.description ? { description: author.description } : {}),
          },
          breadcrumbSchema([
            { name: "Blog", url: "/blog" },
            { name: author.name, url: `/blog/autor/${slug}` },
          ]),
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <nav className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          <Link href="/blog" className="hover:text-blue-600">Blog</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 dark:text-gray-300">{author.name}</span>
        </nav>

        <header className="flex items-center gap-4 mb-10">
          <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold text-2xl overflow-hidden flex-shrink-0">
            {author.avatar ? (
              <Image src={author.avatar} alt={author.name} width={64} height={64} className="object-cover w-full h-full" />
            ) : (
              author.name.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{author.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              {author.description || `Articole publicate de ${author.name} pe blogul HandyFlow.`}
            </p>
          </div>
        </header>

        {posts.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            Acest autor nu are încă articole publicate.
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
      </div>
      <SiteFooter />
    </div>
  );
}
