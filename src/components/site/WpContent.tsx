import { getPageHtml } from "@/lib/wordpress";
import { RichContent } from "@/components/site/RichContent";

/**
 * Reusable editable content block. Renders a WordPress Page (by slug) as HTML,
 * or nothing if the page doesn't exist. Drop it into any listing page; create a
 * matching WordPress Page to fill it. Content updates appear within ~5 min (ISR).
 * Inline shortcodes (e.g. [search]) in the page body are expanded to widgets.
 */
export async function WpContent({ slug }: { slug: string }) {
  const html = await getPageHtml(slug);
  if (!html) return null;
  return (
    <section className="hf-band px-4 py-12 bg-white dark:bg-gray-950">
      <RichContent
        html={html}
        className="max-w-3xl mx-auto prose prose-lg dark:prose-invert prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-xl"
      />
    </section>
  );
}
