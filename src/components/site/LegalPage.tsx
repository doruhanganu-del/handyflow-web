import { SiteNav } from "./SiteNav";
import { SiteFooter } from "./SiteFooter";
import { RichContent } from "./RichContent";
import { getPageBySlug } from "@/lib/wordpress";

/**
 * Renders a legal/policy page. Content is editable in WordPress: create a Page
 * with the matching `wpSlug` at cms.handyflow.ro and it shows up here. Until the
 * WordPress page exists, a friendly placeholder is shown instead of an error.
 */
export async function LegalPage({
  wpSlug,
  title,
}: {
  wpSlug: string;
  title: string;
}) {
  let content: string | null = null;
  try {
    const page = await getPageBySlug(wpSlug);
    content = page?.content?.rendered?.trim() || null;
  } catch {
    content = null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <article className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-8">
          {title}
        </h1>
        {content ? (
          <RichContent
            html={content}
            className="prose prose-lg dark:prose-invert max-w-none prose-a:text-blue-600"
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-8 text-gray-500 dark:text-gray-400">
            Conținutul acestei pagini va fi disponibil în curând.
          </div>
        )}
      </article>
      <SiteFooter />
    </div>
  );
}
