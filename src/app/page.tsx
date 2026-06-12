import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { Footer } from "@/components/site/Footer";
import { TradesGrid } from "@/components/site/TradesGrid";
import { LocalitiesCarousel } from "@/components/site/LocalitiesCarousel";
import { MobileAppPromo } from "@/components/site/MobileAppPromo";
import { BlogCarousel } from "@/components/site/BlogCarousel";
import { SearchFilters } from "@/components/site/SearchFilters";
import { WpContent } from "@/components/site/WpContent";
import { PageBlocks } from "@/components/site/PageBlocks";
import { ProBenefitsModal } from "@/components/site/ProBenefitsModal";
import { INDEX_TRADES } from "@/lib/trades";
import { withSeoOverride } from "@/lib/seo-data";
import { Wrench, Search, Star } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/", {
    title: "HandyFlow - Platforma #1 pentru meseriași",
    description:
      "Găsește meseriași verificați în România pe HandyFlow: electricieni, instalatori, constructori și alți specialiști în orașul tău.",
    alternates: { canonical: "/" },
  });
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />

      {/* Hero — intent selector */}
      <section className="px-4 pt-20 pb-16 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Star className="h-4 w-4" /> Platforma #1 pentru meseriași din România
          </h1>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 dark:text-white mb-6">
            Totul într-un singur loc pentru{" "}
            <span className="text-blue-600">meșterul modern</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
            Gestionează clienți, trimite oferte profesionale în PDF, urmărești proiecte și
            construiești-ți reputația online. Prima lună gratuită, fără card de credit.
          </p>

          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <Link
              href="/auth/register?role=professional"
              className="group flex flex-col items-center gap-3 p-6 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition-all shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5"
            >
              <Wrench className="h-8 w-8" />
              <div>
                <div className="font-bold text-lg">Sunt meșter / profesionist</div>
                <div className="text-blue-100 text-sm mt-1">Vreau să-mi gestionez afacerea</div>
              </div>
            </Link>
            <Link
              href="/meseriasi"
              className="group flex flex-col items-center gap-3 p-6 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-2xl transition-all border-2 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:-translate-y-0.5"
            >
              <Search className="h-8 w-8 text-blue-600" />
              <div>
                <div className="font-bold text-lg">Caut un meșter</div>
                <div className="text-gray-500 dark:text-gray-400 text-sm mt-1">Găsesc specialistul potrivit</div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Filter system (right after hero) */}
      <section className="px-4 pb-12">
        <div className="max-w-5xl mx-auto">
          <SearchFilters allTrades={INDEX_TRADES} />
        </div>
      </section>

      {/* All trades carousel */}
      <TradesGrid />

      {/* Localities carousel (renders only when there are populated localities) */}
      <LocalitiesCarousel />

      {/* Pricing teaser */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">Simplu și transparent</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-10">
            Începi cu 30 de zile PRO gratuit. Apoi rămâi gratuit (listare de bază) sau treci la PRO.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 max-w-xl mx-auto">
            {[
              { label: "Gratuit", desc: "Cont gratuit pe viață · listare de bază", price: "0 RON", highlight: false },
              { label: "PRO", desc: "Promovat în top · recenzii · app nelimitat", price: "49 RON/lună", highlight: true },
            ].map(({ label, desc, price, highlight }) => (
              <div
                key={label}
                className={`rounded-2xl p-6 border-2 ${highlight ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"}`}
              >
                <div className="font-bold text-lg text-gray-900 dark:text-white">{label}</div>
                <div className="text-gray-500 dark:text-gray-400 text-sm mt-1">{desc}</div>
                <div className={`text-2xl font-bold mt-3 ${highlight ? "text-blue-600" : "text-gray-900 dark:text-white"}`}>{price}</div>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <ProBenefitsModal />
          </div>
        </div>
      </section>

      {/* Mobile app promo */}
      <MobileAppPromo />

      {/* Editable content from WordPress (Gutenberg) on the "home" page —
          same page that holds the ACF content blocks below. */}
      <WpContent slug="home" />

      {/* Editable content blocks (FAQ, rich text, CTA) — managed in Supabase page_blocks */}
      <section className="py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <PageBlocks path="/" />
        </div>
      </section>

      {/* Blog carousel (last) */}
      <BlogCarousel />

      <Footer />
    </div>
  );
}
