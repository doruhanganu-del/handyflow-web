import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ListingActions } from "@/components/site/ListingActions";
import { tradeLabel } from "@/lib/trades";
import { JsonLd, breadcrumbSchema, clampDesc, placeLabel, SITE_URL } from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";
import { MapPin, Phone, BadgeAlert } from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
}

interface Listing {
  id: string;
  slug: string;
  name: string;
  trade: string;
  trades: string[] | null;
  city: string | null;
  county: string | null;
  phone: string | null;
}

async function getListing(slug: string): Promise<Listing | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("directory_listings")
    .select("id, slug, name, trade, trades, city, county, phone")
    .eq("slug", slug)
    .eq("hidden", false)
    .maybeSingle();
  return (data as Listing | null) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const l = await getListing(slug);
  if (!l) return { title: "Firmă — HandyFlow" };
  const where = placeLabel(l.city, l.county);
  return {
    title: `${l.name} - ${tradeLabel(l.trade)}${where ? ` din ${where}` : ""} - HandyFlow`,
    description: clampDesc(
      `${l.name}, ${tradeLabel(l.trade)}${where ? ` din ${where}` : ""}. Date de contact pe HandyFlow. Ești proprietarul? Revendică-ți profilul gratuit.`
    ),
    alternates: { canonical: `/meseriasi/firma/${slug}` },
  };
}

export default async function FirmaPage({ params }: Props) {
  const { slug } = await params;
  const l = await getListing(slug);
  if (!l) notFound();

  const trades = l.trades && l.trades.length > 0 ? l.trades : [l.trade];
  const where = placeLabel(l.city, l.county);
  const phone = l.phone ? l.phone.split(/[;,/]/)[0].trim() : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: l.name,
    "@id": `${SITE_URL}/meseriasi/firma/${slug}`,
    url: `${SITE_URL}/meseriasi/firma/${slug}`,
    ...(phone ? { telephone: phone } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: l.city ?? undefined,
      addressRegion: l.county ?? undefined,
      addressCountry: "RO",
    },
    knowsAbout: trades.map(tradeLabel),
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd
        data={[
          jsonLd,
          breadcrumbSchema([
            { name: "Meseriași", url: "/meseriasi" },
            { name: tradeLabel(l.trade), url: `/meseriasi/${l.trade}` },
            { name: l.name, url: `/meseriasi/firma/${slug}` },
          ]),
        ]}
      />

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <nav className="text-sm text-gray-500 dark:text-gray-400">
          <Link href="/meseriasi" className="hover:text-blue-600">Meseriași</Link>
          <span className="mx-2">/</span>
          <Link href={`/meseriasi/${l.trade}`} className="hover:text-blue-600">{tradeLabel(l.trade)}</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 dark:text-gray-300">{l.name}</span>
        </nav>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{l.name}</h1>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {trades.map((t) => (
              <Link key={t} href={`/meseriasi/${t}`}>
                <Badge variant="blue">{tradeLabel(t)}</Badge>
              </Link>
            ))}
          </div>
          {where && (
            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mt-2 text-sm">
              <MapPin className="h-4 w-4" /> {where}
            </div>
          )}

          {phone && (
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 mt-6 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors"
            >
              <Phone className="h-5 w-5" /> {phone}
            </a>
          )}

          <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400 mb-2">
              <BadgeAlert className="h-4 w-4" /> Listare neconfirmată
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
              Date din surse publice deschise (
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-600">© OpenStreetMap contributors</a>
              ). Profilul nu a fost încă revendicat de proprietar.
            </p>
            <ListingActions id={l.id} />
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Ești meșter? <Link href="/profesionisti" className="text-blue-600 hover:underline">Creează-ți profilul pe HandyFlow →</Link>
          </p>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
