import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SearchFilters } from "@/components/site/SearchFilters";
import { ProfileCard, PROFILE_CARD_COLUMNS, type DirectoryProfile } from "@/components/site/ProfileCard";
import { ListingCard, type DirectoryListing } from "@/components/site/ListingCard";
import { rankByMembership } from "@/lib/ranking";
import { INDEX_TRADES, locationSlug } from "@/lib/trades";
import { SearchX } from "lucide-react";

interface Props {
  searchParams: Promise<{ meserii?: string; localitati?: string }>;
}

interface LocOpt { slug: string; name: string; county: string; }

export const metadata: Metadata = {
  title: "Caută meseriași | HandyFlow",
  description: "Filtrează meseriași după meserie și localitate pe HandyFlow.",
  robots: { index: false, follow: true }, // search results are not indexable
};

export default async function CautaPage({ searchParams }: Props) {
  const sp = await searchParams;
  const tradeSlugs = sp.meserii ? sp.meserii.split(",").filter(Boolean) : [];
  const locSlugs = sp.localitati ? sp.localitati.split(",").filter(Boolean) : [];

  const supabase = await createClient();

  // Resolve selected localities (for the filter chips).
  let initialLocalities: LocOpt[] = [];
  if (locSlugs.length) {
    const { data } = await supabase
      .from("localities")
      .select("slug, name, county")
      .in("slug", locSlugs);
    initialLocalities = (data ?? []) as LocOpt[];
  }

  // Candidate professionals.
  let query = supabase
    .from("web_profiles")
    .select(PROFILE_CARD_COLUMNS)
    .eq("is_trade_public", true)
    .neq("slug", null)
    .neq("display_name", "")
    .limit(1000);
  if (tradeSlugs.length) {
    query = query.or(`trade.in.(${tradeSlugs.join(",")}),trades.ov.{${tradeSlugs.join(",")}}`);
  }
  const { data } = await query;
  let pros = (data ?? []) as unknown as DirectoryProfile[];

  // Locality filter (slugified county-city).
  if (locSlugs.length) {
    const set = new Set(locSlugs);
    pros = pros.filter((p) => set.has(locationSlug(p.county, p.city) ?? ""));
  }

  const hasFilters = tradeSlugs.length > 0 || locSlugs.length > 0;

  // Order professionals PRO/premium first, then free.
  const { sorted: rankedPros, promoted } = await rankByMembership(pros);

  // Unclaimed OSM listings matching the same filters — shown LAST.
  let listings: DirectoryListing[] = [];
  if (hasFilters) {
    let lq = supabase
      .from("directory_listings")
      .select("id, slug, name, trade, trades, city, county, phone, website")
      .eq("hidden", false)
      .limit(500);
    if (tradeSlugs.length) {
      lq = lq.or(`trade.in.(${tradeSlugs.join(",")}),trades.ov.{${tradeSlugs.join(",")}}`);
    }
    if (locSlugs.length) lq = lq.in("location_slug", locSlugs);
    const { data: ld } = await lq;
    listings = (ld ?? []) as DirectoryListing[];
  }

  const total = rankedPros.length + listings.length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">
          Caută meseriași
        </h1>

        <div className="mb-8">
          <SearchFilters
            allTrades={INDEX_TRADES}
            initialTrades={tradeSlugs}
            initialLocalities={initialLocalities}
          />
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          {hasFilters
            ? `${total} rezultat(e) pentru filtrele alese.`
            : "Alege filtrele de mai sus și apasă Caută."}
        </p>

        {total === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500 dark:text-gray-400">
            <SearchX className="h-10 w-10 mb-3" />
            <p>Niciun meseriaș nu corespunde filtrelor alese.</p>
            <p className="text-sm mt-1">Încearcă să elimini un filtru sau să cauți în altă localitate.</p>
          </div>
        ) : (
          <>
            {rankedPros.length > 0 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {rankedPros.map((p) => (
                  <ProfileCard key={p.id} p={p} promoted={promoted.has(p.user_id)} />
                ))}
              </div>
            )}

            {listings.length > 0 && (
              <section className={rankedPros.length > 0 ? "mt-12" : ""}>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Alte firme din zona ta <span className="text-gray-400 font-normal">(neconfirmate)</span>
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-4">
                  Listări din surse publice deschise (
                  <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-600">© OpenStreetMap contributors</a>
                  ). Ești tu? Revendică-ți profilul gratuit.
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {listings.map((l) => (
                    <ListingCard key={l.id} l={l} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <SiteFooter />
    </div>
  );
}
