import Link from "next/link";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WpContent } from "@/components/site/WpContent";
import { JsonLd, breadcrumbSchema } from "@/lib/seo";
import { withSeoOverride } from "@/lib/seo-data";
import { ShieldCheck, Sparkles, HandHeart, MapPin, Search, Wrench, ArrowRight } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/despre-noi", {
    title: "Despre noi - HandyFlow",
    description:
      "HandyFlow conectează clienții cu meseriași de încredere din România și ajută profesioniștii să-și gestioneze și să-și crească afacerea.",
    alternates: { canonical: "/despre-noi" },
  });
}

const values = [
  {
    icon: ShieldCheck,
    title: "Încredere",
    desc: "Profiluri reale, recenzii și certificări verificate, ca să alegi în cunoștință de cauză.",
  },
  {
    icon: Sparkles,
    title: "Simplitate",
    desc: "Găsești meseriașul potrivit în câteva clicuri, iar profesioniștii își gestionează totul dintr-un singur loc.",
  },
  {
    icon: HandHeart,
    title: "Sprijin local",
    desc: "Punem în valoare meseriașii din România și îi ajutăm să fie găsiți de clienții din zona lor.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <JsonLd data={[breadcrumbSchema([{ name: "Despre noi", url: "/despre-noi" }])]} />

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero */}
        <header className="text-center mb-14">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Despre <span className="text-blue-600">HandyFlow</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Conectăm oamenii cu meseriași de încredere și ajutăm profesioniștii din România
            să-și gestioneze și să-și crească afacerea.
          </p>
        </header>

        {/* Mission */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Misiunea noastră</h2>
          <div className="space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
            <p>
              HandyFlow s-a născut dintr-o nevoie simplă: găsirea unui meseriaș bun nu ar trebui să fie
              o loterie, iar un profesionist serios nu ar trebui să piardă timp prețios cu hârtii și calcule.
            </p>
            <p>
              Construim o platformă unde clienții descoperă rapid specialiști verificați din orașul lor, iar
              meseriașii au la îndemână toate uneltele de care au nevoie — profil public, portofoliu, recenzii,
              oferte și devize — într-o aplicație modernă, gândită pentru România.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">Ce ne ghidează</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {values.map((v) => (
              <div key={v.title} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <div className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                  <v.icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1.5">{v.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Who it's for */}
        <section className="grid md:grid-cols-2 gap-5 mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8">
            <Search className="h-7 w-7 text-blue-600 mb-3" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Pentru clienți</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Cauți după meserie și localitate, vezi portofolii și recenzii reale și iei legătura direct cu
              meseriașul potrivit — gratuit.
            </p>
            <Link href="/meseriasi" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
              Caută un meșter <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8">
            <Wrench className="h-7 w-7 text-blue-600 mb-3" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Pentru meseriași</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Îți faci un profil public indexat de Google, îți prezinți lucrările și gestionezi oferte, devize și
              clienți dintr-un singur loc. Prima lună e gratuită.
            </p>
            <Link href="/profesionisti" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
              Vezi beneficiile <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Editable WordPress content (optional — shows if a "despre-noi" page exists) */}
        <WpContent slug="despre-noi" />

        {/* CTA */}
        <section className="rounded-2xl bg-blue-600 text-white p-8 sm:p-10 text-center">
          <h2 className="text-2xl font-bold mb-2">Ești meseriaș? Hai în HandyFlow.</h2>
          <p className="text-blue-100 mb-6 max-w-xl mx-auto">
            Gestionează-ți oferte, clienți și profilul public. Prima lună gratuită, fără card.
          </p>
          <Link
            href="/auth/register?role=professional"
            className="inline-flex items-center justify-center min-h-[48px] px-7 bg-white text-blue-700 hover:bg-blue-50 font-semibold rounded-xl transition-colors"
          >
            Începe gratuit
          </Link>
        </section>

        {/* Operator note */}
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-10 flex items-center justify-center gap-1.5">
          <MapPin className="h-4 w-4 text-blue-600" />
          O platformă marca{" "}
          <a href="https://seo2agency.com/" target="_blank" rel="noopener noreferrer" className="font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600">
            O2 Digital
          </a>
          .
        </p>
      </div>
      <SiteFooter />
    </div>
  );
}
