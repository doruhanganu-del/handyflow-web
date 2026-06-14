import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CookieSettingsLink } from "@/components/site/CookieSettingsLink";

export const metadata: Metadata = {
  title: "Politica de cookies - HandyFlow",
  description:
    "Cum folosește HandyFlow cookie-urile: categorii (strict necesare, preferințe, statistici, marketing), temei legal, durată și cum îți gestionezi consimțământul.",
  alternates: { canonical: "/cookies" },
};

const LAST_UPDATED = "14 iunie 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{title}</h2>
      <div className="space-y-3 text-gray-600 dark:text-gray-300 leading-relaxed">{children}</div>
    </section>
  );
}

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <article className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">Politica de cookies</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">Ultima actualizare: {LAST_UPDATED}</p>

        <Section title="1. Ce sunt cookie-urile">
          <p>
            Cookie-urile sunt fișiere text de mici dimensiuni stocate pe dispozitivul tău (computer, telefon, tabletă)
            atunci când vizitezi un site. Ele permit site-ului să rețină acțiuni și preferințe pe o anumită perioadă.
            Folosim și tehnologii similare (local storage, pixeli), pe care le numim generic „cookie-uri” în această politică.
          </p>
        </Section>

        <Section title="2. Temeiul legal">
          <p>
            Prelucrăm cookie-urile în conformitate cu Regulamentul (UE) 2016/679 (GDPR), Directiva ePrivacy și
            Legea nr. 506/2004 privind prelucrarea datelor cu caracter personal în sectorul comunicațiilor electronice.
            Cookie-urile <strong>strict necesare</strong> se instalează în baza interesului legitim de a furniza serviciul.
            Toate celelalte cookie-uri (preferințe, statistici, marketing) se instalează <strong>numai cu consimțământul tău
            prealabil</strong>, exprimat prin bannerul de cookie-uri. Până când îți exprimi alegerea, nu sunt activate
            cookie-uri non-esențiale.
          </p>
        </Section>

        <Section title="3. Categoriile de cookie-uri folosite">
          <div className="not-prose overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800 text-left">
                  <th className="px-4 py-3 font-semibold text-gray-700 dark:text-gray-200">Categorie</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 dark:text-gray-200">Scop</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 dark:text-gray-200">Durată</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                <tr>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">Strict necesare<br /><span className="text-xs font-normal text-green-600 dark:text-green-400">mereu active</span></td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Autentificare, securitate, păstrarea sesiunii și a alegerii tale privind cookie-urile. Fără ele site-ul nu funcționează.</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Sesiune – 12 luni</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">Preferințe</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Rețin opțiuni precum localitatea sau alte setări, pentru o experiență personalizată.</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Până la 12 luni</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">Statistici</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Măsoară anonim modul de utilizare a site-ului (Google Analytics), ca să îl îmbunătățim.</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Până la 24 de luni</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">Marketing</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Măsoară campaniile și permit afișarea de conținut relevant pe alte platforme.</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Până la 24 de luni</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="4. Cookie-uri de la terți">
          <p>
            Pentru statistici și marketing folosim servicii Google (Google Analytics, prin Google Tag Manager). Acestea
            sunt încărcate cu <strong>Consimțământ Google (Consent Mode)</strong>: înainte de acordul tău, ele nu stochează
            identificatori în cookie-uri. Poți consulta{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-700">
              Politica de confidențialitate Google
            </a>{" "}
            și{" "}
            <a href="https://policies.google.com/technologies/cookies" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-700">
              modul în care Google folosește cookie-urile
            </a>
            .
          </p>
        </Section>

        <Section title="5. Cum îți gestionezi consimțământul">
          <p>
            Îți poți schimba sau retrage consimțământul oricând, fără a afecta legalitatea prelucrării de dinainte de retragere.
            Apasă butonul de mai jos pentru a redeschide setările:
          </p>
          <div className="not-prose">
            <CookieSettingsLink className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors">
              Modifică preferințele cookie
            </CookieSettingsLink>
          </div>
          <p>
            De asemenea, poți bloca sau șterge cookie-urile din setările browserului tău (Chrome, Firefox, Safari, Edge).
            Reține că dezactivarea cookie-urilor strict necesare poate afecta funcționarea site-ului.
          </p>
        </Section>

        <Section title="6. Modificări și contact">
          <p>
            Putem actualiza această politică periodic. La schimbări semnificative îți vom cere din nou consimțământul.
            Pentru întrebări privind cookie-urile sau datele tale, scrie-ne la{" "}
            <a href="mailto:contact@handyflow.ro" className="text-blue-600 underline hover:text-blue-700">contact@handyflow.ro</a>.
            Vezi și{" "}
            <a href="/confidentialitate" className="text-blue-600 underline hover:text-blue-700">Politica de confidențialitate</a>.
          </p>
        </Section>
      </article>
      <SiteFooter />
    </div>
  );
}
