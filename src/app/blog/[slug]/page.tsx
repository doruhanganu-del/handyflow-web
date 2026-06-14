import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Badge } from "@/components/ui/Badge";
import { PostBlocks } from "@/components/site/PageBlocks";
import { RichContent } from "@/components/site/RichContent";
import { getPostBySlug, getAllPostSlugs, toPlainText } from "@/lib/wordpress";
import { JsonLd, breadcrumbSchema, clampDesc } from "@/lib/seo";
import { withSeoOverride } from "@/lib/seo-data";
import { CalendarDays, User, ChevronLeft, Tag } from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
}

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://handyflow.ro";

// Pre-render known posts at build time; new ones are generated on-demand (ISR).
export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Articol negăsit — HandyFlow" };

  const description = clampDesc(post.excerpt || toPlainText(post.content));
  const url = `${SITE_URL}/blog/${post.slug}`;

  return withSeoOverride(`/blog/${post.slug}`, {
    title: `${post.title} - HandyFlow`,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url,
      publishedTime: post.date,
      modifiedTime: post.modified,
      images: post.featuredImage ? [{ url: post.featuredImage.url }] : undefined,
    },
    twitter: {
      card: post.featuredImage ? "summary_large_image" : "summary",
      title: post.title,
      description,
      images: post.featuredImage ? [post.featuredImage.url] : undefined,
    },
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.modified,
    image: post.featuredImage?.url,
    author: post.author
      ? { "@type": "Person", name: post.author, ...(post.authorSlug ? { url: `${SITE_URL}/blog/autor/${post.authorSlug}` } : {}) }
      : { "@type": "Organization", name: "HandyFlow" },
    publisher: {
      "@type": "Organization",
      name: "HandyFlow",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/handyflow-logo.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/blog/${post.slug}` },
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />

      <JsonLd
        data={[
          jsonLd,
          breadcrumbSchema([
            { name: "Blog", url: "/blog" },
            { name: post.title, url: `/blog/${post.slug}` },
          ]),
        ]}
      />

      <article className="max-w-3xl mx-auto px-4 py-10">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 mb-6 min-h-[44px]"
        >
          <ChevronLeft className="h-4 w-4" /> Înapoi la blog
        </Link>

        <header className="mb-8">
          <div className="flex flex-wrap gap-2 mb-3">
            {post.categories.map((c) => (
              <Link key={c.slug} href={`/blog-category/${c.slug}`}>
                <Badge variant="blue">{c.name}</Badge>
              </Link>
            ))}
          </div>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {post.tags.map((t) => (
                <Link key={t.slug} href={`/blog-tag/${t.slug}`} className="group">
                  <Badge variant="gray" className="group-hover:bg-blue-100 group-hover:text-blue-700 dark:group-hover:bg-blue-900/30 dark:group-hover:text-blue-300 transition-colors">
                    <Tag className="h-3 w-3 mr-1" />
                    {t.name}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-4">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </span>
            {post.author && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4" />
                {post.authorSlug ? (
                  <Link href={`/blog/autor/${post.authorSlug}`} className="hover:text-blue-600">{post.author}</Link>
                ) : (
                  post.author
                )}
              </span>
            )}
          </div>
        </header>

        {post.featuredImage && (
          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden mb-8 bg-gray-100 dark:bg-gray-800">
            <Image
              src={post.featuredImage.url}
              alt={post.featuredImage.alt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <RichContent
          html={post.content}
          className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-xl"
        />

        <PostBlocks slug={post.slug} className="flex flex-col gap-10 mt-12" />

        <div className="mt-12 p-6 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/40 text-center">
          <p className="font-semibold text-gray-900 dark:text-white mb-1">
            Ești meșter? Gestionează-ți oferte și clienți cu HandyFlow.
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Prima lună gratuită, fără card.
          </p>
          <Link
            href="/auth/register?role=professional"
            className="inline-flex items-center justify-center min-h-[44px] px-6 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Începe gratuit
          </Link>
        </div>
      </article>
      <SiteFooter />
    </div>
  );
}
