import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site/SiteNav";
import { ProfileCard, PROFILE_CARD_COLUMNS, type DirectoryProfile } from "@/components/site/ProfileCard";
import { locationSlug } from "@/lib/trades";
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
  return profiles.filter((p) => locationSlug(p.county, p.city) === location);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { location } = await params;
  const loc = await getLocality(location);
  if (!loc) return { title: "Localitate — HandyFlow" };
  const pros = await fetchPros(location);
  const where = `${loc.name}, ${loc.county}`;
  return {
    title: `Meseriași în ${where} | HandyFlow`,
    description: `Găsește meseriași și specialiști verificați în ${where}. Vezi profiluri, recenzii și contactează direct pe HandyFlow.`,
    alternates: { canonical: `/locatii-meseriasi/${location}` },
    // Keep empty localities out of the index to avoid thin content.
    robots: pros.length === 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function LocalityPage({ params }: Props) {
  const { location } = await params;
  const loc = await getLocality(location);
  if (!loc) notFound();

  const pros = await fetchPros(location);
  const where = `${loc.name}, ${loc.county}`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <nav className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          <Link href="/locatii-meseriasi" className="hover:text-blue-600">Localități</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 dark:text-gray-300">{loc.name}</span>
        </nav>

        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            <MapPin className="h-7 w-7 text-blue-600" /> Meseriași în {loc.name}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {pros.length > 0
              ? `${pros.length} specialist(i) în ${where}.`
              : `Încă nu avem meseriași listați în ${where}.`}
          </p>
        </header>

        {pros.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-10 text-center text-gray-500 dark:text-gray-400">
            <p className="mb-4">Fii primul specialist din {loc.name} pe HandyFlow.</p>
            <Link
              href="/auth/register?role=professional"
              className="inline-flex items-center justify-center min-h-[44px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
            >
              Înscrie-te gratuit
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pros.map((p) => (
              <ProfileCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
