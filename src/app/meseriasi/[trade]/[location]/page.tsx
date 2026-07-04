import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ProfileCard, PROFILE_CARD_COLUMNS, type DirectoryProfile } from "@/components/site/ProfileCard";
import { isValidTradeSlug, tradeLabel, locationSlug, locationLabel } from "@/lib/trades";
import { JsonLd, breadcrumbSchema, itemListSchema, clampDesc } from "@/lib/seo";
import { withSeoOverride } from "@/lib/seo-data";
import { PageBlocks } from "@/components/site/PageBlocks";
import { RichContent } from "@/components/site/RichContent";
import { ListingCard } from "@/components/site/ListingCard";
import { getPageHtml } from "@/lib/wordpress";
import { getListingsByTradeLocation } from "@/lib/listings";
import { rankByMembership } from "@/lib/ranking";

interface Props {
  params: Promise<{ trade: string; location: string }>;
}

async function fetchMatches(trade: string, location: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("web_profiles")
    .select(PROFILE_CARD_COLUMNS)
    .or(`trade.eq.${trade},trades.cs.{${trade}}`)
    .eq("is_trade_public", true)
    .neq("slug", null)
    .neq("display_name", "")
    .limit(500);

  const profiles = (data ?? []) as unknown as DirectoryProfile[];
  const matched = profiles.filter((p) => locationSlug(p.county, p.city) === location);
  const label = matched.length
    ? locationLabel(matched[0].county, matched[0].city)
    : null;
  return { matched, label };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { trade, location } = await params;
  if (!isValidTradeSlug(trade)) return { title: "Meseriași — HandyFlow" };
  const tLabel = tradeLabel(trade);
  const { label } = await fetchMatches(trade, location);
  const where = (label ?? location).replace(/^(.+),\s*\1$/, "$1");
  return withSeoOverride(`/meseriasi/${trade}/${location}`, {
    title: `Listă ${tLabel} din ${where} - HandyFlow`,
    description: clampDesc(`${tLabel} verificați din ${where}. Vezi profiluri, recenzii și contactează direct pe HandyFlow.`),
    alternates: { canonical: `/meseriasi/${trade}/${location}` },
  });
}

export default async function TradeLocationPage({ params }: Props) {
  const { trade, location } = await params;
  if (!isValidTradeSlug(trade)) notFound();

  const tLabel = tradeLabel(trade);
  const { matched, label } = await fetchMatches(trade, location);

  // Avoid thin/empty indexable pages.
  if (matched.length === 0) notFound();

  const [listings, intro] = await Promise.all([
    getListingsByTradeLocation(trade, location),
    // Optional per-page editable content, managed in WordPress
    // (Page slug "meseriasi-<trade>-<location>").
    getPageHtml(`meseriasi-${trade}-${location}`),
  ]);
  const { sorted: ranked, promoted } = await rankByMembership(matched);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Meseriași", url: "/meseriasi" },
            { name: tLabel, url: `/meseriasi/${trade}` },
            { name: label ?? location, url: `/meseriasi/${trade}/${location}` },
          ]),
          itemListSchema(
            `${tLabel} în ${label ?? location}`,
            matched.filter((p) => p.slug).map((p) => `/meseriasi/profil/${p.slug}`)
          ),
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <nav className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          <Link href="/meseriasi" className="hover:text-blue-600">Meseriași</Link>
          <span className="mx-2">/</span>
          <Link href={`/meseriasi/${trade}`} className="hover:text-blue-600">{tLabel}</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 dark:text-gray-300">{label}</span>
        </nav>

        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {tLabel} în {label}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {tLabel} din {label} pe HandyFlow. Profiluri verificate, recenzii și contact direct — găsește specialistul
            potrivit aproape de tine.
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">{matched.length} specialist(i) în zona ta.</p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ranked.map((p) => (
            <ProfileCard key={p.id} p={p} promoted={promoted.has(p.user_id)} />
          ))}
        </div>

        {listings.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Alte firme {tLabel.toLowerCase()} în {label}{" "}
              <span className="text-gray-400 font-normal">(neconfirmate)</span>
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
          <PageBlocks path={`/meseriasi/${trade}/${location}`} />
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
