import Link from "next/link";
import Image from "next/image";
import { getPosts, type BlogPost } from "@/lib/wordpress";
import { ArrowRight, Newspaper } from "lucide-react";

/** Carousel of the latest blog posts (last homepage section). */
export async function BlogCarousel() {
  let posts: BlogPost[] = [];
  try {
    ({ posts } = await getPosts({ perPage: 8 }));
  } catch {
    posts = [];
  }
  if (posts.length === 0) return null;

  return (
    <section className="hf-band py-20 px-4 bg-white dark:bg-gray-950">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              De pe blogul HandyFlow
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              Sfaturi și noutăți pentru meseriași și clienți.
            </p>
          </div>
          <Link
            href="/blog"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 flex-shrink-0"
          >
            Vezi toate articolele <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 [scrollbar-width:thin]">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group snap-start flex-shrink-0 w-72 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all"
            >
              <div className="relative aspect-[16/9] bg-gray-100 dark:bg-gray-700">
                {post.featuredImage ? (
                  <Image
                    src={post.featuredImage.url}
                    alt={post.featuredImage.alt}
                    fill
                    sizes="288px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-600">
                    <Newspaper className="h-10 w-10" />
                  </div>
                )}
              </div>
              <div className="p-5">
                {post.categories[0] && (
                  <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
                    {post.categories[0].name}
                  </span>
                )}
                <h3 className="font-bold text-gray-900 dark:text-white mt-1 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                  {post.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center sm:hidden mt-2">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
            Vezi toate articolele <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
