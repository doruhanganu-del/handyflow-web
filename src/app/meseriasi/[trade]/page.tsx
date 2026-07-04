import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ProfileCard, PROFILE_CARD_COLUMNS, type DirectoryProfile } from "@/components/site/ProfileCard";
import { isValidTradeSlug, tradeLabel, locationSlug, locationLabel } from "@/lib/trades";
import { getPageHtml } from "@/lib/wordpress";
import { JsonLd, breadcrumbSchema, itemListSchema, clampDesc } from "@/lib/seo";
import { withSeoOverride } from "@/lib/seo-data";
import { PageBlocks } from "@/components/site/PageBlocks";
import { RichContent } from "@/components/site/RichContent";
import { ListingCard } from "@/components/site/ListingCard";
import { getListingsByTrade } from "@/lib/listings";
import { rankByMembership } from "@/lib/ranking";
import { MapPin } from "lucide-react";

interface Props {
  params: Promise<{ trade: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { trade } = await params;
  if (!isValidTradeSlug(trade)) return { title: "Meseriași — HandyFlow" };
  const label = tradeLabel(trade);
  return withSeoOverride(`/meseriasi/${trade}`, {
    title: `Listă ${label} din România - HandyFlow`,
    description: clampDesc(`${label} verificați din România. Vezi profiluri, recenzii și contactează direct specialistul pe HandyFlow.`),
    alternates: { canonical: `/meseriasi/${trade}` },
  });
}

async function fetchTradeProfiles(trade: string): Promise<DirectoryProfile[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("web_profiles")
    .select(PROFILE_CARD_COLUMNS)
    .or(`trade.eq.${trade},trades.cs.{${trade}}`)
    .eq("is_trade_public", true)
    .neq("slug", null)
    .neq("display_name", "")
    .limit(200);
  return (data ?? []) as unknown as DirectoryProfile[];
}

export default async function TradePage({ params }: Props) {
  const { trade } = await params;
  if (!isValidTradeSlug(trade)) notFound();

  const label = tradeLabel(trade);
  const [profilesRaw, listings] = await Promise.all([
    fetchTradeProfiles(trade),
    getListingsByTrade(trade),
  ]);
  const { sorted: profiles, promoted } = await rankByMembership(profilesRaw);
  // Optional per-trade editable content, managed in WordPress (Page slug "meseriasi-<trade>").
  const intro = await getPageHtml(`meseriasi-${trade}`);

  // Distinct locations among these professionals, for sub-page links.
  const locations = new Map<string, string>();
  for (const p of profiles) {
    const slug = locationSlug(p.county, p.city);
    if (slug && !locations.has(slug)) locations.set(slug, locationLabel(p.county, p.city));
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Meseriași", url: "/meseriasi" },
            { name: label, url: `/meseriasi/${trade}` },
          ]),
          itemListSchema(
            `${label} în România`,
            profiles.filter((p) => p.slug).map((p) => `/meseriasi/profil/${p.slug}`)
          ),
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <nav className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          <Link href="/meseriasi" className="hover:text-blue-600">Meseriași</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 dark:text-gray-300">{label}</span>
        </nav>

        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {label} în România
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {label} verificați din România pe HandyFlow. Vezi profiluri, recenzii și date de contact și alege
            specialistul potrivit pentru lucrarea ta.
          </p>
          {profiles.length > 0 && (
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">{profiles.length} specialist(i) disponibili.</p>
          )}
        </header>

        {locations.size > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> Caută pe localități
            </h2>
            <div className="flex flex-wrap gap-2">
              {[...locations.entries()].map(([slug, lbl]) => (
                <Link
                  key={slug}
                  href={`/meseriasi/${trade}/${slug}`}
                  className="px-3.5 py-1.5 rounded-full text-sm font-medium bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-blue-300"
                >
                  {lbl}
                </Link>
              ))}
            </div>
          </div>
        )}

        {profiles.length === 0 ? (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            Niciun specialist listat încă.{" "}
            <Link href="/profesionisti" className="text-blue-600 hover:underline">
              Ești {label.toLowerCase()}? Înscrie-te.
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.map((p) => (
              <ProfileCard key={p.id} p={p} promoted={promoted.has(p.user_id)} />
            ))}
          </div>
        )}

        {listings.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Alte firme {label.toLowerCase()} <span className="text-gray-400 font-normal">(neconfirmate)</span>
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

        {intro && (
          <RichContent
            html={intro}
            className="prose dark:prose-invert max-w-none prose-a:text-blue-600 mt-12"
          />
        )}

        <div className="mt-12">
          <PageBlocks path={`/meseriasi/${trade}`} />
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
