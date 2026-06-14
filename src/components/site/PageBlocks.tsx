import Link from "next/link";
import { getPageBlocks, getPostBlocks, type PageBlock, type FaqData, type RichtextData, type CtaData, type VersusData } from "@/lib/page-blocks";
import { JsonLd, faqSchema } from "@/lib/seo";
import { FaqAccordion } from "@/components/site/FaqAccordion";

/**
 * Renders the editable content blocks for a page path (WordPress ACF, falling
 * back to Supabase `page_blocks`). FAQ blocks emit both the accordion UI and
 * FAQPage JSON-LD. Drop <PageBlocks path="/..." /> anywhere in a page body.
 */
export async function PageBlocks({ path, className }: { path: string; className?: string }) {
  const blocks = await getPageBlocks(path);
  if (blocks.length === 0) return null;
  return <BlockList blocks={blocks} className={className} />;
}

/**
 * Same content blocks, but read from a single blog post's ACF field.
 * Drop <PostBlocks slug={post.slug} /> below an article body.
 */
export async function PostBlocks({ slug, className }: { slug: string; className?: string }) {
  const blocks = await getPostBlocks(slug);
  if (blocks.length === 0) return null;
  return <BlockList blocks={blocks} className={className} />;
}

export function BlockList({ blocks, className }: { blocks: PageBlock[]; className?: string }) {
  return (
    <div className={className ?? "flex flex-col gap-10"}>
      {blocks.map((b) => {
        if (b.type === "faq") {
          const d = b.data as FaqData;
          const items = (d.items ?? []).filter((it) => it?.q && it?.a);
          if (items.length === 0) return null;
          return (
            <section key={b.id}>
              <JsonLd data={faqSchema(items)} />
              {d.title && (
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-5">{d.title}</h2>
              )}
              <FaqAccordion items={items} />
            </section>
          );
        }

        if (b.type === "richtext") {
          const d = b.data as RichtextData;
          if (!d.html) return null;
          return (
            <section key={b.id}>
              {d.title && (
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{d.title}</h2>
              )}
              <div
                className="prose prose-gray dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: d.html }}
              />
            </section>
          );
        }

        if (b.type === "versus") {
          const d = b.data as VersusData;
          const rows = (d.rows ?? []).filter((r) => r.left || r.right);
          if (rows.length === 0) return null;
          return (
            <section key={b.id}>
              {d.title && (
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-5">{d.title}</h2>
              )}
              <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="w-1/2 px-5 py-3 text-left font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-gray-700">
                        {d.left_header}
                      </th>
                      <th className="w-1/2 px-5 py-3 text-left font-semibold text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 border-b border-l border-gray-200 dark:border-gray-700">
                        {d.right_header}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                        <td className="px-5 py-3 text-gray-800 dark:text-gray-100 bg-blue-50/40 dark:bg-blue-900/10 align-top">
                          {r.left}
                        </td>
                        <td className="px-5 py-3 text-gray-600 dark:text-gray-400 border-l border-gray-100 dark:border-gray-800 align-top">
                          {r.right}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        }

        if (b.type === "cta") {
          const d = b.data as CtaData;
          if (!d.button_label || !d.button_href) return null;
          return (
            <section
              key={b.id}
              className="rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-8 text-center"
            >
              {d.title && (
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{d.title}</h2>
              )}
              {d.text && <p className="text-gray-600 dark:text-gray-300 mb-5">{d.text}</p>}
              <Link
                href={d.button_href}
                className="inline-flex items-center justify-center min-h-[44px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
              >
                {d.button_label}
              </Link>
            </section>
          );
        }

        return null;
      })}
    </div>
  );
}
