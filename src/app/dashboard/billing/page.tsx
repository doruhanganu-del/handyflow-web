"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Star, CreditCard } from "lucide-react";
import { SubscriptionBanner } from "@/components/dashboard/SubscriptionBanner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function BillingPage() {
  const [loading, setLoading] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const manageSubscription = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/revenuecat/manage", { method: "POST" });
      const data = await res.json();
      if (data.managementUrl) {
        window.location.href = data.managementUrl;
        return;
      }
      if (!data.active) {
        alert("Nu ai un abonament activ de anulat.");
      } else {
        alert(
          "Abonamentul este gestionat din magazinul din care l-ai cumpărat (App Store / Google Play). Anulează-l din setările de abonamente ale magazinului."
        );
      }
    } catch {
      alert("Eroare. Încearcă din nou.");
    }
    setLoading(false);
  };

  const startCheckout = async (currency: "RON" | "EUR" | "GBP") => {
    setLoading(true);
    const res = await fetch("/api/revenuecat/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else {
      alert("Eroare la redirecționare. Încearcă din nou.");
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Abonament</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
        Gestionează abonamentul tău HandyFlow Premium. Un singur abonament — activ și pe site, și în aplicația mobilă.
      </p>

      <SubscriptionBanner />

      <div className="flex flex-col gap-5">
        {/* Premium */}
        <Card>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
              <Star className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="font-bold text-gray-900 dark:text-white">Abonament Premium</h2>
                <Badge variant="blue">Recomandat</Badge>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Tot nelimitat: oferte, fotografii, recenzii moderate, certificări. Include PRO în aplicația mobilă.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {([
                  { label: "49 RON", sublabel: "/ lună", currency: "RON" },
                  { label: "9.99 EUR", sublabel: "/ lună", currency: "EUR" },
                  { label: "8.99 GBP", sublabel: "/ lună", currency: "GBP" },
                ] as const).map(({ label, sublabel, currency }) => (
                  <button
                    key={currency}
                    onClick={() => startCheckout(currency)}
                    disabled={loading}
                    className="flex flex-col items-center py-4 px-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all disabled:opacity-50"
                  >
                    <span className="font-bold text-gray-900 dark:text-white">{label}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{sublabel}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Manage */}
        <Card>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
              <CreditCard className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-gray-900 dark:text-white mb-1">Gestionează / Anulează abonamentul</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Vezi facturile, schimbă metoda de plată sau anulează abonamentul PRO. Te ducem automat în locul
                potrivit: portalul de facturare (plată pe web) sau setările de abonamente din App Store / Google Play
                (dacă l-ai cumpărat din aplicație).
              </p>
              <button
                onClick={() => setConfirmCancel(true)}
                disabled={loading}
                className="inline-flex items-center justify-center min-h-[44px] px-5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 font-semibold rounded-xl transition-colors disabled:opacity-50"
              >
                Gestionează / Anulează PRO
              </button>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Gestionează / Anulează abonamentul PRO"
        confirmLabel="Continuă"
        loading={loading}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => {
          setConfirmCancel(false);
          manageSubscription();
        }}
      >
        <p>
          Te ducem în portalul de gestionare/anulare a abonamentului (Stripe pentru plata pe web, sau App Store /
          Google Play dacă l-ai cumpărat din aplicație).
        </p>
        <p className="font-medium text-gray-800 dark:text-gray-200">
          Dacă anulezi PRO, după expirarea perioadei deja plătite vei pierde:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>promovarea în <strong>topul</strong> listei (vei apărea după meseriașii PRO);</li>
          <li>afișarea și moderarea <strong>recenziilor</strong>;</li>
          <li>accesul în <strong>aplicația mobilă</strong>;</li>
          <li>fotografiile peste limita gratuită de <strong>3</strong>.</li>
        </ul>
        <p>Abonamentul rămâne activ până la finalul perioadei deja plătite.</p>
      </ConfirmDialog>
    </div>
  );
}
