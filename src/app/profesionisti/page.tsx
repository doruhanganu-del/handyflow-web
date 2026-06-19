import Link from "next/link";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WpContent } from "@/components/site/WpContent";
import { withSeoOverride } from "@/lib/seo-data";
import {
  Search,
  Star,
  Images,
  BadgeCheck,
  MessageSquareQuote,
  Wrench,
  Check,
  ArrowRight,
  Mail,
} from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/profesionisti", {
    title: "Pentru profesioniști - HandyFlow",
    description:
      "Fii găsit de clienți noi în directorul HandyFlow. Gestionează-ți profilul, portofoliul, recenziile și certificările.",
    alternates: { canonical: "/profesionisti" },
  });
}

const benefits = [
  {
    icon: Search,
    title: "Fii găsit de clienți noi",
    desc: "Apari în directorul public HandyFlow, indexat de Google, când clienții caută un meșter în zona ta.",
  },
  {
    icon: Mail,
    title: "Cereri de la clienți pe email",
    desc: "Clienții descriu lucrarea direct pe site, iar tu primești cererea pe email — doar pentru serviciile și localitatea ta. Le contactezi primul.",
  },
  {
    icon: Images,
    title: "Portofoliu de lucrări",
    desc: "Încarcă fotografii de la proiectele finalizate. O imagine valorează cât o mie de oferte.",
  },
  {
    icon: MessageSquareQuote,
    title: "Recenzii de la clienți",
    desc: "Strânge recenzii reale. Cu Premium, tu decizi ce recenzii se publică pe profilul tău.",
  },
  {
    icon: BadgeCheck,
    title: "Certificări verificate",
    desc: "Încarcă-ți certificările și autorizațiile ca să inspiri încredere din primul moment.",
  },
  {
    icon: Wrench,
    title: "Servicii prestate",
    desc: "Listează exact serviciile pe care le oferi, ca să atragi cererile potrivite.",
  },
  {
    icon: Star,
    title: "Premium pe site = PRO în aplicație",
    desc: "Un singur abonament. Plătești o dată și deblochezi tot — și pe site, și în aplicația mobilă.",
  },
];

const freeFeatures = [
  "Profil public în director",
  "Date de contact (telefon, WhatsApp)",
  "Până la 3 fotografii de lucrări",
  "Control asupra datelor afișate",
];

const premiumFeatures = [
  "Tot ce e în Gratuit, plus:",
  "Cereri de la clienți direct pe email (lead-uri din zona ta)",
  "Fotografii nelimitate în portofoliu",
  "Moderarea recenziilor (aprobi / refuzi)",
  "Certificări și autorizații verificate",
  "Listă completă de servicii prestate",
  "Badge „Verificat\" și prioritate în căutări",
  "PRO inclus în aplicația mobilă",
];

export default function ProfessionalsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />

      {/* Hero */}
      <section className="px-4 py-16 sm:py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Wrench className="h-4 w-4" /> Pentru meseriași și profesioniști
          </h1>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 dark:text-white mb-6">
            Mai mulți clienți. Mai puțină bătaie de cap.
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            Construiește-ți o prezență online profesională, fii găsit de clienți
            noi și gestionează-ți reputația — totul dintr-un singur loc.
          </p>
          <Link
            href="/auth/register?role=professional"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-7 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
          >
            Înregistrează-te gratuit <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-3">
            Fără card. Începi în mai puțin de 2 minute.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="px-4 pb-16">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
            >
              <Icon className="h-8 w-8 text-blue-600 mb-4" />
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages */}
      <section className="px-4 pb-20">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-3">
            Pachete simple
          </h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-10">
            Începe gratuit. Treci la Premium când vrei mai mult.
          </p>

          <div className="grid sm:grid-cols-2 gap-6">
            {/* Free */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 flex flex-col">
              <div className="font-bold text-xl text-gray-900 dark:text-white">Gratuit</div>
              <div className="text-3xl font-bold text-gray-900 dark:text-white mt-3 mb-6">
                0 RON
              </div>
              <ul className="space-y-3 flex-1">
                {freeFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/auth/register?role=professional"
                className="mt-8 inline-flex items-center justify-center min-h-[44px] px-6 border-2 border-gray-200 dark:border-gray-600 hover:border-blue-400 text-gray-800 dark:text-gray-200 font-semibold rounded-xl transition-colors"
              >
                Începe gratuit
              </Link>
            </div>

            {/* Premium */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border-2 border-blue-500 p-8 flex flex-col relative shadow-lg shadow-blue-500/10">
              <span className="absolute -top-3 left-8 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                Recomandat
              </span>
              <div className="font-bold text-xl text-gray-900 dark:text-white">Premium</div>
              <div className="text-3xl font-bold text-blue-600 mt-3 mb-1">
                49 RON<span className="text-base font-medium text-gray-500">/lună</span>
              </div>
              <div className="text-xs text-gray-400 dark:text-gray-500 mb-6">
                Include PRO în aplicația mobilă
              </div>
              <ul className="space-y-3 flex-1">
                {premiumFeatures.map((f, i) => (
                  <li
                    key={f}
                    className={`flex items-start gap-2 text-sm ${
                      i === 0
                        ? "font-semibold text-gray-900 dark:text-white"
                        : "text-gray-600 dark:text-gray-300"
                    }`}
                  >
                    {i !== 0 && <Check className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />}
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/auth/register?role=professional&plan=premium"
                className="mt-8 inline-flex items-center justify-center gap-2 min-h-[44px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
              >
                Alege Premium <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-6">
            Ai cumpărat deja PRO în aplicația mobilă? Primești automat Premium pe
            site cu același cont.
          </p>
        </div>
      </section>

      <WpContent slug="profesionisti" />
      <SiteFooter />
    </div>
  );
}
