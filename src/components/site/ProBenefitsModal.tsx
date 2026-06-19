"use client";

import { useState } from "react";
import {
  X, Crown, TrendingUp, Eye, Star, Smartphone, FileText, Users, MessageCircle,
  CheckCircle2, MapPin, Wallet, FileSignature, Wrench, ArrowRight, Mail,
} from "lucide-react";

const PRO_BENEFITS = [
  { icon: Mail, text: "Primești cereri de la clienți direct pe email — lucrări din zona ta" },
  { icon: TrendingUp, text: "Promovare în topul listei de meseriași" },
  { icon: Eye, text: "Vizibilitate mai mare în directorul HandyFlow" },
  { icon: Star, text: "Recenzii de la clienți — le aprobi și se afișează pe profilul tău public" },
  { icon: Smartphone, text: "Acces nelimitat în aplicația mobilă HandyFlow" },
];

const APP_BENEFITS = [
  { icon: Users, text: "Gestionare clienți (CRM, import din agenda telefonului)" },
  { icon: FileText, text: "Oferte PDF profesionale în câteva secunde" },
  { icon: MessageCircle, text: "Trimite oferte și contracte direct pe WhatsApp" },
  { icon: CheckCircle2, text: "Tracker proiecte — de la Lead la Contract semnat" },
  { icon: MapPin, text: "Navigare către client cu Google Maps" },
  { icon: Wallet, text: "Evidență financiară: avansuri, plăți, situații PDF" },
  { icon: FileSignature, text: "Generare contracte în 3 click-uri" },
  { icon: Wrench, text: "Prețar personalizat pe meseria ta" },
];

export function ProBenefitsModal({
  label = "Vezi beneficiile PRO",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className ?? "text-blue-600 hover:underline font-medium"}
      >
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-gray-800 flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
                <Crown className="h-5 w-5 text-blue-600" /> HandyFlow PRO
              </h3>
              <button type="button" onClick={() => setOpen(false)} aria-label="Închide">
                <X className="h-6 w-6 text-gray-400 hover:text-gray-600" />
              </button>
            </div>

            <div className="px-6 py-5">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
                Contul de bază e gratuit pe viață. Cu PRO ești promovat, primești recenzii și
                deblochezi toată aplicația mobilă.
              </p>

              <h4 className="text-xs font-semibold uppercase tracking-wide text-blue-600 mb-3">Pe site</h4>
              <ul className="space-y-2.5 mb-6">
                {PRO_BENEFITS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-200">
                    <Icon className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" /> {text}
                  </li>
                ))}
              </ul>

              <h4 className="text-xs font-semibold uppercase tracking-wide text-blue-600 mb-3">
                Aplicația mobilă HandyFlow
              </h4>
              <ul className="space-y-2.5 mb-6">
                {APP_BENEFITS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-200">
                    <Icon className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" /> {text}
                  </li>
                ))}
              </ul>

              <a
                href="/dashboard/billing"
                className="inline-flex w-full items-center justify-center gap-2 min-h-[48px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
              >
                Treci la PRO <ArrowRight className="h-4 w-4" />
              </a>
              <p className="text-xs text-center text-gray-400 mt-3">
                Începi cu 30 de zile PRO gratuit, fără card de credit.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
