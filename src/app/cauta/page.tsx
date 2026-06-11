import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site/SiteNav";
import { Footer } from "@/components/site/Footer";
import { SearchFilters } from "@/components/site/SearchFilters";
import { ProfileCard, PROFILE_CARD_COLUMNS, type DirectoryProfile } from "@/components/site/ProfileCard";
import { INDEX_TRADES, locationSlug } from "@/lib/trades";
import { SearchX } from "lucide-react";

interface Props {
  searchParams: Promise<{ meserii?: string; localitati?: string; rating?: string }>;
}

interface LocOpt { slug: string; name: string; county: string; }
type ProWithUser = DirectoryProfile & { user_id: string };

export const metadata: Metadata = {
  title: "Caută meseriași | HandyFlow",
  description: "Filtrează meseriași după meserie, localitate și recenzii pe HandyFlow.",
  robots: { index: false, follow: true }, // search results are not indexable
};

export default async function CautaPage({ searchParams }: Props) {
  const sp = await searchParams;
  const tradeSlugs = sp.meserii ? sp.meserii.split(",").filter(Boolean) : [];
  const locSlugs = sp.localitati ? sp.localitati.split(",").filter(Boolean) : [];
  const minRating = sp.rating ? Number(sp.rating) : 0;

  const supabase = await createClient();

  // Resolve selected localities (for the filter chips + count).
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
    .select(`${PROFILE_CARD_COLUMNS}, user_id`)
    .eq("is_trade_public", true)
    .neq("slug", null)
    .neq("display_name", "")
    .limit(1000);
  if (tradeSlugs.length) query = query.in("trade", tradeSlugs);
  const { data } = await query;
  let pros = (data ?? []) as unknown as ProWithUser[];

  // Locality filter (slugified county-city).
  if (locSlugs.length) {
    const set = new Set(locSlugs);
    pros = pros.filter((p) => set.has(locationSlug(p.county, p.city) ?? ""));
  }

  // Minimum-rating filter (only Pro pros have publicly visible/approved reviews).
  if (minRating > 0 && pros.length) {
    const ids = pros.map((p) => p.user_id);
    const { data: revs } = await supabase
      .from("reviews")
      .select("professional_user_id, rating")
      .in("professional_user_id", ids);
    const agg = new Map<string, { sum: number; n: number }>();
    for (const r of (revs ?? []) as { professional_user_id: string; rating: number }[]) {
      const a = agg.get(r.professional_user_id) ?? { sum: 0, n: 0 };
      a.sum += r.rating;
      a.n += 1;
      agg.set(r.professional_user_id, a);
    }
    pros = pros.filter((p) => {
      const a = agg.get(p.user_id);
      return a && a.n > 0 && a.sum / a.n >= minRating;
    });
  }

  const hasFilters = tradeSlugs.length > 0 || locSlugs.length > 0 || minRating > 0;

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
            initialRating={minRating}
          />
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          {hasFilters
            ? `${pros.length} rezultat(e) pentru filtrele alese.`
            : "Alege filtrele de mai sus și apasă Caută."}
        </p>

        {pros.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500 dark:text-gray-400">
            <SearchX className="h-10 w-10 mb-3" />
            <p>Niciun meseriaș nu corespunde filtrelor alese.</p>
            <p className="text-sm mt-1">Încearcă să elimini un filtru sau să cauți în altă localitate.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pros.map((p) => (
              <ProfileCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
