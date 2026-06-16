import Link from "next/link";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SearchFilters } from "@/components/site/SearchFilters";
import { WpContent } from "@/components/site/WpContent";
import { PageBlocks } from "@/components/site/PageBlocks";
import { INDEX_TRADES } from "@/lib/trades";
import { getTradeCounts } from "@/lib/listings";
import { withSeoOverride } from "@/lib/seo-data";
import { JsonLd, breadcrumbSchema, itemListSchema } from "@/lib/seo";
import { Wrench, ChevronRight } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/meseriasi", {
    title: "Listă meseriași din România - HandyFlow",
    description:
      "Listă completă de meseriași verificați din România. Alege meseria și găsește specialistul potrivit pe HandyFlow.",
    alternates: { canonical: "/meseriasi" },
  });
}

export default async function MeseriasiIndexPage() {
  const counts = await getTradeCounts();
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Meseriași", url: "/meseriasi" }]),
          itemListSchema(
            "Meserii pe HandyFlow",
            INDEX_TRADES.map((t) => `/meseriasi/${t.slug}`)
          ),
        ]}
      />

      <section className="px-4 pt-8">
        <div className="max-w-5xl mx-auto">
          <SearchFilters allTrades={INDEX_TRADES} />
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <header className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Găsește un meseriaș
          </h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Caută meseriași profesioniști din România: electricieni, instalatori, constructori, zugravi și
            alți specialiști. Alege meseria și găsește rapid profesionistul potrivit în orașul tău.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {INDEX_TRADES.map((t) => {
            const count = counts[t.slug] ?? 0;
            return (
              <Link
                key={t.slug}
                href={`/meseriasi/${t.slug}`}
                className="group flex items-center justify-between gap-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 flex-shrink-0">
                    <Wrench className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-semibold text-gray-900 dark:text-white truncate">
                      {t.label}
                    </span>
                    {count > 0 ? (
                      <span className="block text-xs font-medium text-blue-600">
                        {count} {count === 1 ? "meseriaș" : "meseriași"}
                      </span>
                    ) : (
                      <span className="block text-xs text-gray-400 dark:text-gray-500">Fii primul</span>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-blue-500 flex-shrink-0" />
              </Link>
            );
          })}
        </div>
        <div className="mt-12">
          <PageBlocks path="/meseriasi" />
        </div>
      </div>

      <WpContent slug="meseriasi" />
      <SiteFooter />
    </div>
  );
}
