import { FileText, Users, CheckCircle, Star, Wrench, MessageCircle, Smartphone, ArrowRight } from "lucide-react";
import { ProBenefitsModal } from "./ProBenefitsModal";

const APP_URL = "https://seo2agency.com/tools/handyflow-app/";

const FEATURES = [
  { icon: FileText, title: "Oferte PDF instant", desc: "Generează oferte profesionale cu logo-ul tău, în câteva secunde." },
  { icon: Users, title: "Gestionare clienți", desc: "Baza ta de clienți — persoane fizice și juridice (cu CUI), mereu la îndemână." },
  { icon: CheckCircle, title: "Tracker proiecte", desc: "Urmărești fiecare proiect de la Lead la Finalizat, cu follow-up și calendar." },
  { icon: Star, title: "Profil public", desc: "Fii găsit de clienți noi prin directorul HandyFlow." },
  { icon: Wrench, title: "Prețar personalizat", desc: "Pornești cu un prețar pre-completat pentru meseria ta." },
  { icon: MessageCircle, title: "Integrare WhatsApp", desc: "Trimite oferte și confirmări direct pe WhatsApp, cu un click." },
];

/** Mobile-app download promo (penultimate homepage section). */
export function MobileAppPromo() {
  return (
    <section className="py-20 px-4 bg-gradient-to-br from-gray-950 via-blue-950 to-gray-900 text-white border-y-4 border-blue-500">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 ring-1 ring-blue-400/40 text-blue-200 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
            <Smartphone className="h-4 w-4" /> Aplicația mobilă HandyFlow
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Afacerea ta de meseriaș, în buzunar
          </h2>
          <p className="text-blue-100 text-lg">
            Gestionează clienți, oferte și proiecte de oriunde. Descarcă aplicația
            HandyFlow și ai tot ce-ți trebuie pe telefon.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl bg-white/10 backdrop-blur p-6 border border-white/10">
              <Icon className="h-7 w-7 mb-3" />
              <h3 className="font-bold mb-1">{title}</h3>
              <p className="text-blue-100 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <a
            href={APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[52px] px-8 bg-white text-blue-700 hover:bg-blue-50 font-bold rounded-xl transition-colors shadow-lg"
          >
            <Smartphone className="h-5 w-5" /> Descarcă aplicația
            <ArrowRight className="h-5 w-5" />
          </a>
          <div className="mt-4">
            <ProBenefitsModal
              label="Vezi toate beneficiile PRO"
              className="text-sm font-medium text-blue-200 hover:text-white underline"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
