import Link from "next/link";
import { getPopulatedLocalities } from "@/lib/locations";
import { MapPin, ArrowRight } from "lucide-react";

/** Horizontal carousel of localities that currently have professionals. */
export async function LocalitiesCarousel() {
  const localities = await getPopulatedLocalities();
  if (localities.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Meseriași în orașul tău
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              Localități cu specialiști disponibili acum.
            </p>
          </div>
          <Link
            href="/locatii-meseriasi"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 flex-shrink-0"
          >
            Vezi toate <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 [scrollbar-width:thin]">
          {localities.slice(0, 30).map((l) => (
            <Link
              key={l.slug}
              href={`/locatii-meseriasi/${l.slug}`}
              className="group snap-start flex-shrink-0 w-44 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all"
            >
              <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 mb-3 group-hover:scale-110 transition-transform">
                <MapPin className="h-5 w-5" />
              </span>
              <div className="font-bold text-gray-900 dark:text-white truncate">{l.city}</div>
              <div className="text-xs text-gray-400 dark:text-gray-500 truncate">{l.county}</div>
              <div className="mt-2 text-sm text-blue-600 font-medium">
                {l.count} {l.count === 1 ? "specialist" : "specialiști"}
              </div>
            </Link>
          ))}
        </div>

        <Link
          href="/locatii-meseriasi"
          className="sm:hidden inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 mt-2"
        >
          Vezi toate localitățile <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
