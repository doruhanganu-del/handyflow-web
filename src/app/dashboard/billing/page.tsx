"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Star, Zap, CreditCard, AlertTriangle } from "lucide-react";
import { DeleteAccountButton } from "@/components/dashboard/DeleteAccountButton";
import { SubscriptionBanner } from "@/components/dashboard/SubscriptionBanner";

export default function BillingPage() {
  const [loading, setLoading] = useState(false);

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

  const activateTrial = async () => {
    setLoading(true);
    const res = await fetch("/api/trial", { method: "POST" });
    const data = await res.json();
    if (data.success) window.location.href = "/dashboard";
    else {
      alert(data.error === "Trial already used" ? "Trial-ul a fost deja activat." : "Eroare. Încearcă din nou.");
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
        {/* Trial */}
        <Card className="border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center flex-shrink-0">
              <Zap className="h-5 w-5 text-green-600" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-green-800 dark:text-green-200">Trial Gratuit — 30 de zile</h2>
              <p className="text-sm text-green-600 dark:text-green-400 mt-1 mb-4">
                Acces nelimitat la toate funcțiile. Fără card de credit. Se poate anula oricând.
              </p>
              <Button onClick={activateTrial} loading={loading} className="bg-green-600 hover:bg-green-700">
                Activează trial gratuit
              </Button>
            </div>
          </div>
        </Card>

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
                onClick={manageSubscription}
                disabled={loading}
                className="inline-flex items-center justify-center min-h-[44px] px-5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 font-semibold rounded-xl transition-colors disabled:opacity-50"
              >
                Gestionează / Anulează PRO
              </button>
            </div>
          </div>
        </Card>

        {/* Danger zone */}
        <Card className="border-red-200 dark:border-red-800">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-gray-900 dark:text-white mb-1">Șterge contul</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Îți ștergem definitiv contul și toate datele (profil, mesaje, recenzii). Anulează-ți întâi abonamentul
                activ. Acțiunea este ireversibilă.
              </p>
              <DeleteAccountButton />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
