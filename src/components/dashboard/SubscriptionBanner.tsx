"use client";

import { useEffect, useState } from "react";
import { Star, AlertCircle, Clock, Info } from "lucide-react";

interface Status {
  state: "lifetime" | "renewing" | "cancelled_active" | "trial" | "active" | "none";
  expiresDate: string | null;
  trialEndsAt: string | null;
  store: string | null;
}

function fmt(d: string | null): string {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return "";
  }
}

const STORE_LABEL: Record<string, string> = {
  app_store: "App Store",
  play_store: "Google Play",
  stripe: "web (card)",
  rc_billing: "web (card)",
};

export function SubscriptionBanner() {
  const [s, setS] = useState<Status | null>(null);

  useEffect(() => {
    fetch("/api/account/status")
      .then((r) => (r.ok ? r.json() : null))
      .then(setS)
      .catch(() => {});
  }, []);

  if (!s) return null;

  const store = s.store ? STORE_LABEL[s.store] ?? s.store : null;
  let tone = "gray";
  let icon = <Info className="h-5 w-5" />;
  let text = "Nu ai un abonament PRO activ.";

  if (s.state === "lifetime") {
    tone = "green";
    icon = <Star className="h-5 w-5" />;
    text = "Cont cu acces nelimitat (tester).";
  } else if (s.state === "renewing") {
    tone = "blue";
    icon = <Star className="h-5 w-5" />;
    text = `Abonament PRO activ — se reînnoiește automat pe ${fmt(s.expiresDate)}${store ? ` (${store})` : ""}.`;
  } else if (s.state === "cancelled_active") {
    tone = "amber";
    icon = <Clock className="h-5 w-5" />;
    text = `Abonament PRO anulat — rămâne activ până pe ${fmt(s.expiresDate)}. Nu se va reînnoi.`;
  } else if (s.state === "trial") {
    tone = "green";
    icon = <Clock className="h-5 w-5" />;
    text = s.trialEndsAt ? `Trial activ — expiră pe ${fmt(s.trialEndsAt)}.` : "Trial activ.";
  } else if (s.state === "active") {
    tone = "blue";
    icon = <Star className="h-5 w-5" />;
    text = "Abonament PRO activ.";
  } else {
    icon = <AlertCircle className="h-5 w-5" />;
  }

  const tones: Record<string, string> = {
    blue: "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200",
    green: "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200",
    amber: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200",
    gray: "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300",
  };

  return (
    <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium mb-6 ${tones[tone]}`}>
      <span className="flex-shrink-0">{icon}</span>
      <span>{text}</span>
    </div>
  );
}
