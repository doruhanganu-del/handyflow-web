import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ProfileCard, PROFILE_CARD_COLUMNS, type DirectoryProfile } from "@/components/site/ProfileCard";
import { locationSlug, slugify } from "@/lib/trades";
import { JsonLd, breadcrumbSchema, itemListSchema, clampDesc, placeLabel } from "@/lib/seo";
import { withSeoOverride } from "@/lib/seo-data";
import { PageBlocks } from "@/components/site/PageBlocks";
import { RichContent } from "@/components/site/RichContent";
import { ListingCard } from "@/components/site/ListingCard";
import { getPageHtml } from "@/lib/wordpress";
import { getListingsByLocation } from "@/lib/listings";
import { rankByMembership } from "@/lib/ranking";
import { MapPin } from "lucide-react";

interface Props {
  params: Promise<{ location: string }>;
}

interface Locality {
  county: string;
  name: string;
  type: string | null;
}

async function getLocality(slug: string): Promise<Locality | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("localities")
    .select("county, name, type")
    .eq("slug", slug)
    .maybeSingle();
  return (data as Locality | null) ?? null;
}

async function fetchPros(location: string): Promise<DirectoryProfile[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("web_profiles")
    .select(PROFILE_CARD_COLUMNS)
    .eq("is_trade_public", true)
    .neq("slug", null)
    .neq("display_name", "")
    .limit(1000);
  const profiles = (data ?? []) as unknown as DirectoryProfile[];
  // The plain "București" page aggregates all sectors (match by county).
  if (location === "bucuresti-bucuresti") {
    return profiles.filter((p) => slugify(p.county ?? "") === "bucuresti");
  }
  return profiles.filter((p) => locationSlug(p.county, p.city) === location);
}

/** Resolve a display name/county from the localities DB, falling back to a matched profile. */
function resolveName(loc: Locality | null, pros: DirectoryProfile[]) {
  const name = loc?.name ?? pros[0]?.city ?? "";
  const county = loc?.county ?? pros[0]?.county ?? "";
  return { name, county, where: placeLabel(name, county) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { location } = await params;
  const [loc, pros] = await Promise.all([getLocality(location), fetchPros(location)]);
  if (!loc && pros.length === 0) return { title: "Localitate — HandyFlow" };
  const { name, county } = resolveName(loc, pros);
  const place = placeLabel(name, county);
  return withSeoOverride(`/locatii-meseriasi/${location}`, {
    title: `Listă meseriași din ${place} - HandyFlow`,
    description: clampDesc(`Listă de meseriași verificați din ${place}. Profiluri, recenzii și contact direct pe HandyFlow.`),
    alternates: { canonical: `/locatii-meseriasi/${location}` },
    // Keep empty localities out of the index to avoid thin content.
    robots: pros.length === 0 ? { index: false, follow: true } : undefined,
  });
}

export default async function LocalityPage({ params }: Props) {
  const { location } = await params;
  const [loc, pros, listings, intro] = await Promise.all([
    getLocality(location),
    fetchPros(location),
    getListingsByLocation(location),
    getPageHtml(`locatii-meseriasi-${location}`),
  ]);

  // 404 only if it is neither a known locality nor has any matching pros/listings.
  if (!loc && pros.length === 0 && listings.length === 0) notFound();

  const { name, where } = resolveName(loc, pros);
  const { sorted: rankedPros, promoted } = await rankByMembership(pros);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Localități", url: "/locatii-meseriasi" },
            { name, url: `/locatii-meseriasi/${location}` },
          ]),
          itemListSchema(
            `Meseriași în ${name}`,
            pros.filter((p) => p.slug).map((p) => `/meseriasi/profil/${p.slug}`)
          ),
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <nav className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          <Link href="/locatii-meseriasi" className="hover:text-blue-600">Localități</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 dark:text-gray-300">{name}</span>
        </nav>

        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            <MapPin className="h-7 w-7 text-blue-600" /> Meseriași în {name}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {pros.length > 0
              ? `Meseriași verificați din ${where} pe HandyFlow. Vezi profiluri, recenzii și date de contact și găsește rapid specialistul potrivit în zona ta.`
              : `Încă nu avem meseriași listați în ${where}. Fii primul specialist din zonă pe HandyFlow.`}
          </p>
          {pros.length > 0 && (
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">{pros.length} specialist(i) în {where}.</p>
          )}
        </header>

        {pros.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-10 text-center text-gray-500 dark:text-gray-400">
            <p className="mb-4">Fii primul specialist din {name} pe HandyFlow.</p>
            <Link
              href="/auth/register?role=professional"
              className="inline-flex items-center justify-center min-h-[44px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
            >
              Înscrie-te gratuit
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rankedPros.map((p) => (
              <ProfileCard key={p.id} p={p} promoted={promoted.has(p.user_id)} />
            ))}
          </div>
        )}

        {listings.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Alte firme din {name} <span className="text-gray-400 font-normal">(neconfirmate)</span>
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
          <PageBlocks path={`/locatii-meseriasi/${location}`} />
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
