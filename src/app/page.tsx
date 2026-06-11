import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getPageHtml } from "@/lib/wordpress";
import { Wrench, Search, CheckCircle, Star, Users, FileText } from "lucide-react";

export default async function HomePage() {
  // Optional editable content block, managed in WordPress (Page slug "homepage-continut").
  const homeContent = await getPageHtml("homepage-continut");
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold text-blue-600">HandyFlow</span>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/auth/login"
              className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Autentificare
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Înregistrare gratuită
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero — intent selector */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Star className="h-4 w-4" /> Platforma #1 pentru meseriași din România
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 dark:text-white mb-6">
            Totul într-un singur loc pentru{" "}
            <span className="text-blue-600">meșterul modern</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
            Gestionează clienți, trimite oferte profesionale în PDF, urmărești proiecte și
            construiești-ți reputația online. Prima lună gratuită, fără card de credit.
          </p>

          {/* Intent cards */}
          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <Link
              href="/auth/register?role=professional"
              className="group flex flex-col items-center gap-3 p-6 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition-all shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5"
            >
              <Wrench className="h-8 w-8" />
              <div>
                <div className="font-bold text-lg">Sunt meșter / profesionist</div>
                <div className="text-blue-100 text-sm mt-1">Vreau să-mi gestionez afacerea</div>
              </div>
            </Link>
            <Link
              href="/meseriasi"
              className="group flex flex-col items-center gap-3 p-6 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-2xl transition-all border-2 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:-translate-y-0.5"
            >
              <Search className="h-8 w-8 text-blue-600" />
              <div>
                <div className="font-bold text-lg">Caut un meșter</div>
                <div className="text-gray-500 dark:text-gray-400 text-sm mt-1">Găsesc specialistul potrivit</div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 dark:bg-gray-900 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Tot ce ai nevoie pentru a lucra profesional
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: FileText, title: "Oferte PDF instant", desc: "Generează oferte profesionale cu logo-ul tău, direct în browser, în câteva secunde." },
              { icon: Users, title: "Gestionare clienți", desc: "Baza ta de clienți — persoane fizice și juridice (cu CUI), organizată și mereu la îndemână." },
              { icon: CheckCircle, title: "Tracker proiecte", desc: "Urmărești fiecare proiect de la Lead la Finalizat, cu timer follow-up și calendar." },
              { icon: Star, title: "Profil public", desc: "Fii găsit de clienți noi prin directorul HandyFlow. Tu controlezi ce informații sunt vizibile." },
              { icon: Wrench, title: "Prețar personalizat", desc: "Pornești cu un prețar pre-completat pentru meseria ta. Modifici oricând." },
              { icon: Search, title: "Integrare WhatsApp", desc: "Trimite oferte și confirmări de programare direct pe WhatsApp, cu un singur click." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
                <Icon className="h-8 w-8 text-blue-600 mb-4" />
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editable content from WordPress (optional) */}
      {homeContent && (
        <section className="py-16 px-4 bg-white dark:bg-gray-950">
          <div
            className="max-w-3xl mx-auto prose prose-lg dark:prose-invert prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-xl"
            dangerouslySetInnerHTML={{ __html: homeContent }}
          />
        </section>
      )}

      {/* Pricing teaser */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">Simplu și transparent</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-10">Începi gratuit. Plătești doar când afacerea ta crește.</p>
          <div className="grid sm:grid-cols-2 gap-4 max-w-xl mx-auto">
            {[
              { label: "Trial", desc: "1 lună nelimitat", price: "Gratuit", highlight: true },
              { label: "PRO", desc: "Nelimitat + toate funcțiile", price: "49 RON/lună", highlight: false },
            ].map(({ label, desc, price, highlight }) => (
              <div
                key={label}
                className={`rounded-2xl p-6 border-2 ${highlight ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"}`}
              >
                <div className="font-bold text-lg text-gray-900 dark:text-white">{label}</div>
                <div className="text-gray-500 dark:text-gray-400 text-sm mt-1">{desc}</div>
                <div className={`text-2xl font-bold mt-3 ${highlight ? "text-blue-600" : "text-gray-900 dark:text-white"}`}>{price}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 dark:border-gray-800 py-8 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 mb-3">
          <Link href="/meseriasi" className="hover:text-blue-600 transition-colors">Meseriași</Link>
          <span>·</span>
          <Link href="/locatii-meseriasi" className="hover:text-blue-600 transition-colors">Localități</Link>
          <span>·</span>
          <Link href="/profesionisti" className="hover:text-blue-600 transition-colors">Pentru profesioniști</Link>
          <span>·</span>
          <Link href="/blog" className="hover:text-blue-600 transition-colors">Blog</Link>
          <span>·</span>
          <Link href="/contact" className="hover:text-blue-600 transition-colors">Contact</Link>
          <span>·</span>
          <Link href="/termeni" className="hover:text-blue-600 transition-colors">Termeni</Link>
          <span>·</span>
          <Link href="/confidentialitate" className="hover:text-blue-600 transition-colors">Confidențialitate</Link>
        </div>
        © {new Date().getFullYear()} HandyFlow. Toate drepturile rezervate.
        <div className="mt-2">
          O platformă marca{" "}
          <a
            href="https://seo2agency.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors"
          >
            O2 Digital
          </a>
        </div>
      </footer>
    </div>
  );
}
