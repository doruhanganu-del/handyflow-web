import Link from "next/link";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SearchFilters } from "@/components/site/SearchFilters";
import { WpContent } from "@/components/site/WpContent";
import { PageBlocks } from "@/components/site/PageBlocks";
import { getPopulatedLocalities } from "@/lib/locations";
import { INDEX_TRADES } from "@/lib/trades";
import { withSeoOverride } from "@/lib/seo-data";
import { JsonLd, breadcrumbSchema, itemListSchema } from "@/lib/seo";
import { MapPin, ChevronRight } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/locatii-meseriasi", {
    title: "Caută meseriași din România după locație - HandyFlow",
    description:
      "Caută meseriași din România după localitate. Răsfoiește orașele și găsește specialiști disponibili pe HandyFlow.",
    alternates: { canonical: "/locatii-meseriasi" },
  });
}

export default async function LocatiiIndexPage() {
  const localities = await getPopulatedLocalities();

  // Group populated localities by county.
  const byCounty = new Map<string, typeof localities>();
  for (const l of localities) {
    const arr = byCounty.get(l.county) ?? [];
    arr.push(l);
    byCounty.set(l.county, arr);
  }
  const counties = [...byCounty.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Localități", url: "/locatii-meseriasi" }]),
          itemListSchema(
            "Localități cu meseriași pe HandyFlow",
            localities.map((l) => `/locatii-meseriasi/${l.slug}`)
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
            Meseriași pe localități
          </h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Caută meseriași din România după localitate pe HandyFlow. Răsfoiește orașele și sectoarele și descoperă
            specialiștii verificați disponibili în zona ta.
          </p>
        </header>

        {counties.length === 0 ? (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            Încă nu avem meseriași listați pe localități.{" "}
            <Link href="/profesionisti" className="text-blue-600 hover:underline">
              Ești meseriaș? Înscrie-te.
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {counties.map(([county, items]) => (
              <section key={county}>
                <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {county}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {items.map((l) => (
                    <Link
                      key={l.slug}
                      href={`/locatii-meseriasi/${l.slug}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                    >
                      {l.city}
                      <span className="text-xs text-gray-400">{l.count}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-12">
          <PageBlocks path="/locatii-meseriasi" />
        </div>
      </div>

      <WpContent slug="locatii-meseriasi" />
      <SiteFooter />
    </div>
  );
}
