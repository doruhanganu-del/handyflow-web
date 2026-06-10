import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Badge } from "@/components/ui/Badge";
import { ReviewForm } from "@/components/site/ReviewForm";
import { ProfileActions } from "@/components/site/ProfileActions";
import { tradeLabel, locationSlug, locationLabel } from "@/lib/trades";
import { MapPin, Phone, Globe, ChevronLeft, Star, Award, Paperclip, Briefcase, Users } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://handyflow.ro";

interface WebProfile {
  user_id: string;
  display_name: string;
  trade: string;
  city: string | null;
  county: string | null;
  bio: string | null;
  phone: string | null;
  website: string | null;
  avatar_url: string | null;
  slug: string;
  is_name_public: boolean;
  is_trade_public: boolean;
  is_city_public: boolean;
  is_bio_public: boolean;
  is_phone_public: boolean;
  is_website_public: boolean;
  is_avatar_public: boolean;
  hire_count: number;
}

interface Review {
  id: string;
  author_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

async function getProfile(slug: string): Promise<WebProfile | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("web_profiles").select("*").eq("slug", slug).single();
  return (data as WebProfile | null) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) return { title: "Meșter — HandyFlow" };
  const name = profile.is_name_public ? profile.display_name : "Meșter";
  const loc = locationLabel(profile.county, profile.city);
  return {
    title: `${name} — ${tradeLabel(profile.trade)}${loc ? ` în ${loc}` : ""} | HandyFlow`,
    description: `Contactează ${name}, ${tradeLabel(profile.trade)}${loc ? ` din ${loc}` : ""}, pe HandyFlow. Vezi portofoliu, servicii și recenzii.`,
    alternates: { canonical: `/meseriasi/profil/${slug}` },
  };
}

function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <div className={`flex gap-0.5 ${className}`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
        />
      ))}
    </div>
  );
}

export default async function ProfilePublicPage({ params }: Props) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) notFound();

  const supabase = await createClient();
  const [photosRes, servicesRes, certsRes, reviewsRes] = await Promise.all([
    supabase.from("work_photos").select("id, image_url, caption").eq("user_id", profile.user_id).order("sort_order"),
    supabase.from("services").select("id, name, description").eq("user_id", profile.user_id).order("sort_order"),
    supabase.from("certifications").select("id, title, issuer, file_url, issued_at").eq("user_id", profile.user_id).order("created_at", { ascending: false }),
    supabase.from("reviews").select("id, author_name, rating, comment, created_at").eq("professional_user_id", profile.user_id).eq("status", "approved").order("created_at", { ascending: false }),
  ]);

  const photos = (photosRes.data ?? []) as { id: string; image_url: string; caption: string | null }[];
  const services = (servicesRes.data ?? []) as { id: string; name: string; description: string | null }[];
  const certs = (certsRes.data ?? []) as { id: string; title: string; issuer: string | null; file_url: string | null; issued_at: string | null }[];
  const reviews = (reviewsRes.data ?? []) as Review[];

  // Viewer context (profiles stay public; these only gate chat/hire/review).
  const { data: { user: viewer } } = await supabase.auth.getUser();
  let viewerName = "";
  let viewerIsClient = false;
  let hasHired = false;
  if (viewer) {
    const [vmRes, vpRes, hireRes] = await Promise.all([
      supabase.from("user_meta").select("role").eq("user_id", viewer.id).maybeSingle(),
      supabase.from("web_profiles").select("display_name").eq("user_id", viewer.id).maybeSingle(),
      supabase.from("hires").select("id").eq("client_user_id", viewer.id).eq("professional_user_id", profile.user_id).maybeSingle(),
    ]);
    viewerIsClient = (vmRes.data as { role?: string } | null)?.role === "client";
    viewerName = (vpRes.data as { display_name?: string } | null)?.display_name ?? "";
    hasHired = Boolean(hireRes.data);
  }
  const clientUserId = viewer && viewerIsClient ? viewer.id : null;
  const loginHref = `/auth/login?next=/meseriasi/profil/${slug}`;

  const tradeSlug = profile.trade;
  const locSlug = locationSlug(profile.county, profile.city);
  const name = profile.is_name_public ? profile.display_name : "Meșter HandyFlow";
  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name,
    "@id": `${SITE_URL}/meseriasi/profil/${slug}`,
    url: `${SITE_URL}/meseriasi/profil/${slug}`,
    ...(profile.is_avatar_public && profile.avatar_url ? { image: profile.avatar_url } : {}),
    ...(profile.is_phone_public && profile.phone ? { telephone: profile.phone } : {}),
    ...(profile.is_website_public && profile.website ? { sameAs: [profile.website] } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.city ?? undefined,
      addressRegion: profile.county ?? undefined,
      addressCountry: "RO",
    },
    description: profile.is_bio_public ? profile.bio ?? undefined : undefined,
    knowsAbout: tradeLabel(tradeSlug),
    ...(reviews.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating.toFixed(1),
            reviewCount: reviews.length,
          },
        }
      : {}),
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <nav className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href={`/meseriasi/${tradeSlug}`} className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 min-h-[44px]">
            <ChevronLeft className="h-4 w-4" /> {tradeLabel(tradeSlug)}
          </Link>
          <Link href="/" className="text-lg font-bold text-blue-600">HandyFlow</Link>
          <ThemeToggle />
        </div>
      </nav>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        {/* Header card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold text-3xl flex-shrink-0 overflow-hidden">
              {profile.is_avatar_public && profile.avatar_url ? (
                <Image src={profile.avatar_url} alt={name} width={80} height={80} className="object-cover w-full h-full" />
              ) : (
                profile.display_name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{name}</h1>
              {profile.is_trade_public && (
                <Link href={`/meseriasi/${tradeSlug}`}>
                  <Badge variant="blue" className="mt-2">{tradeLabel(tradeSlug)}</Badge>
                </Link>
              )}
              {profile.is_city_public && profile.city && (
                <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mt-2 text-sm">
                  <MapPin className="h-4 w-4" />
                  {locSlug ? (
                    <Link href={`/meseriasi/${tradeSlug}/${locSlug}`} className="hover:text-blue-600">
                      {locationLabel(profile.county, profile.city)}
                    </Link>
                  ) : (
                    locationLabel(profile.county, profile.city)
                  )}
                </div>
              )}
              {reviews.length > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <Stars rating={avgRating} />
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {avgRating.toFixed(1)} ({reviews.length})
                  </span>
                </div>
              )}
              {profile.hire_count > 0 && (
                <div className="inline-flex items-center gap-1.5 mt-2 text-sm font-medium text-green-700 dark:text-green-300">
                  <Users className="h-4 w-4" />
                  {profile.hire_count} {profile.hire_count === 1 ? "client a ales" : "clienți au ales"} acest meșter
                </div>
              )}
            </div>
          </div>

          {/* Contact */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            {profile.is_phone_public && profile.phone && (
              <a
                href={`https://wa.me/${profile.phone.replace(/\D/g, "")}?text=${encodeURIComponent("Bună ziua, v-am găsit pe HandyFlow și aș dori să vă contactez.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors"
              >
                <Phone className="h-5 w-5" /> WhatsApp
              </a>
            )}
            {profile.is_phone_public && profile.phone && (
              <a
                href={`tel:${profile.phone}`}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border-2 border-gray-200 dark:border-gray-600 hover:border-blue-400 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-colors"
              >
                <Phone className="h-5 w-5" /> {profile.phone}
              </a>
            )}
            {profile.is_website_public && profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border-2 border-gray-200 dark:border-gray-600 hover:border-blue-400 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-colors"
              >
                <Globe className="h-5 w-5" /> Website
              </a>
            )}
          </div>

          {/* Client actions: chat + hire (viewing/contact stays free above) */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <ProfileActions
              professionalUserId={profile.user_id}
              clientUserId={clientUserId}
              hasHired={hasHired}
              loginHref={loginHref}
            />
          </div>
        </div>

        {/* Despre */}
        {profile.is_bio_public && profile.bio && (
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
            <h2 className="font-bold text-gray-900 dark:text-white mb-3">Despre</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">{profile.bio}</p>
          </section>
        )}

        {/* Servicii */}
        {services.length > 0 && (
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
            <h2 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-600" /> Servicii prestate
            </h2>
            <ul className="grid sm:grid-cols-2 gap-3">
              {services.map((s) => (
                <li key={s.id} className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <div className="font-medium text-gray-900 dark:text-white">{s.name}</div>
                  {s.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{s.description}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Portofoliu */}
        {photos.length > 0 && (
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
            <h2 className="font-bold text-gray-900 dark:text-white mb-4">Portofoliu</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photos.map((ph) => (
                <div key={ph.id} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700">
                  <Image
                    src={ph.image_url}
                    alt={ph.caption ?? "Lucrare"}
                    fill
                    sizes="(max-width: 640px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certificări */}
        {certs.length > 0 && (
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
            <h2 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-600" /> Certificări
            </h2>
            <ul className="space-y-3">
              {certs.map((c) => (
                <li key={c.id} className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{c.title}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {[c.issuer, c.issued_at].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  {c.file_url && (
                    <a href={c.file_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline flex-shrink-0">
                      <Paperclip className="h-3.5 w-3.5" /> Document
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Recenzii */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">
            Recenzii {reviews.length > 0 && <span className="text-gray-400 font-normal">({reviews.length})</span>}
          </h2>
          {reviews.length > 0 ? (
            <ul className="space-y-4 mb-8">
              {reviews.map((r) => (
                <li key={r.id} className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-medium text-gray-900 dark:text-white">{r.author_name}</span>
                    <Stars rating={r.rating} />
                  </div>
                  {r.comment && <p className="text-sm text-gray-600 dark:text-gray-400">{r.comment}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
              Încă nu sunt recenzii. Fii primul care lasă una.
            </p>
          )}

          <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Lasă o recenzie</h3>
            {clientUserId && hasHired ? (
              <ReviewForm
                professionalUserId={profile.user_id}
                clientUserId={clientUserId}
                authorName={viewerName || "Client HandyFlow"}
              />
            ) : clientUserId && !hasHired ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Apasă „Am ales acest meșter" mai sus ca să poți lăsa o recenzie.
              </p>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Doar clienții care au ales acest meșter pot lăsa o recenzie.{" "}
                <Link href={loginHref} className="text-blue-600 hover:underline">Autentifică-te</Link>.
              </p>
            )}
          </div>
        </section>

        <div className="text-center">
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Ești meșter? <Link href="/profesionisti" className="text-blue-600 hover:underline">Creează-ți profilul pe HandyFlow →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
