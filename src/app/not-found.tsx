import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { Footer } from "@/components/site/Footer";
import { SearchFilters } from "@/components/site/SearchFilters";
import { INDEX_TRADES } from "@/lib/trades";
import { Home, Wrench, MapPin, Newspaper } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <SiteNav />

      <main className="flex-1 px-4 py-16 sm:py-24">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-7xl sm:text-8xl font-extrabold tracking-tight text-blue-600">404</p>
          <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Pagina nu a fost găsită
          </h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
            Pagina pe care o cauți nu există sau a fost mutată. Caută un meseriaș mai jos sau revino la pagina principală.
          </p>

          {/* Search */}
          <div className="mt-8 text-left">
            <SearchFilters allTrades={INDEX_TRADES} />
          </div>

          {/* Back home */}
          <div className="mt-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 min-h-[48px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
            >
              <Home className="h-4 w-4" /> Înapoi la pagina principală
            </Link>
          </div>

          {/* Quick links */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-gray-400 dark:text-gray-500">Sau explorează:</span>
            <Link
              href="/meseriasi"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-600"
            >
              <Wrench className="h-3.5 w-3.5" /> Meseriași
            </Link>
            <Link
              href="/locatii-meseriasi"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-600"
            >
              <MapPin className="h-3.5 w-3.5" /> Localități
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-600"
            >
              <Newspaper className="h-3.5 w-3.5" /> Blog
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
