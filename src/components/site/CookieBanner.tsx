"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import {
  readConsent,
  writeConsent,
  ACCEPT_ALL,
  REJECT_ALL,
  OPEN_COOKIE_SETTINGS_EVENT,
  type OptionalCategory,
} from "@/lib/consent";

interface CategoryMeta {
  key: OptionalCategory | "necessary";
  title: string;
  description: string;
  locked?: boolean;
}

const CATEGORIES: CategoryMeta[] = [
  {
    key: "necessary",
    title: "Strict necesare",
    description:
      "Esențiale pentru funcționarea site-ului: autentificare, securitate, păstrarea sesiunii și a alegerii tale privind cookie-urile. Nu pot fi dezactivate.",
    locked: true,
  },
  {
    key: "preferences",
    title: "Preferințe",
    description:
      "Rețin opțiuni precum limba, localitatea sau alte setări, ca să nu le reintroduci de fiecare dată.",
  },
  {
    key: "analytics",
    title: "Statistici",
    description:
      "Ne ajută să înțelegem anonim cum este folosit site-ul (pagini vizitate, trafic), prin Google Analytics, ca să îl îmbunătățim.",
  },
  {
    key: "marketing",
    title: "Marketing",
    description:
      "Folosite pentru a măsura campaniile și a-ți afișa conținut relevant pe alte platforme.",
  },
];

export function CookieBanner() {
  const [visible, setVisible] = useState(false); // banner (no choice yet)
  const [prefsOpen, setPrefsOpen] = useState(false); // preferences modal
  const [decided, setDecided] = useState(false); // a choice has been recorded
  const [prefs, setPrefs] = useState({ preferences: false, analytics: false, marketing: false });

  // Decide on mount: show the banner only if no valid prior choice exists. This
  // is intentionally client-only (reads localStorage), so SSR renders nothing and
  // we set state once after mount — the standard pattern for client-gated UI.
  useEffect(() => {
    const existing = readConsent();
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!existing) {
      setVisible(true);
    } else {
      setDecided(true);
      setPrefs({ preferences: existing.preferences, analytics: existing.analytics, marketing: existing.marketing });
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Let the footer link / policy page re-open the preferences modal anytime.
  useEffect(() => {
    const open = () => {
      const existing = readConsent();
      if (existing) {
        setPrefs({ preferences: existing.preferences, analytics: existing.analytics, marketing: existing.marketing });
      }
      setPrefsOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
  }, []);

  function finish() {
    setVisible(false);
    setPrefsOpen(false);
    setDecided(true);
  }
  function acceptAll() {
    writeConsent(ACCEPT_ALL);
    setPrefs(ACCEPT_ALL);
    finish();
  }
  function rejectAll() {
    writeConsent(REJECT_ALL);
    setPrefs(REJECT_ALL);
    finish();
  }
  function savePrefs() {
    writeConsent(prefs);
    finish();
  }

  return (
    <>
      {/* Floating re-opener — stays in the bottom-left once a choice is made, so
          consent can be changed/withdrawn at any time. */}
      {decided && !visible && !prefsOpen && (
        <button
          type="button"
          onClick={() => setPrefsOpen(true)}
          aria-label="Setări cookie-uri"
          title="Setări cookie-uri"
          className="fixed bottom-4 left-4 z-[55] h-12 w-12 flex items-center justify-center rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
        >
          <Cookie className="h-6 w-6 text-blue-600" />
        </button>
      )}

      {/* Banner */}
      {visible && !prefsOpen && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Notificare cookie-uri"
          className="fixed inset-x-0 bottom-0 z-[60] p-4 sm:p-6"
        >
          <div className="mx-auto max-w-3xl rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-2xl p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <Cookie className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-gray-600 dark:text-gray-300">
                <p className="font-semibold text-gray-900 dark:text-white mb-1">Respectăm confidențialitatea ta</p>
                <p>
                  Folosim cookie-uri strict necesare pentru funcționarea site-ului și, doar cu acordul tău,
                  cookie-uri pentru statistici și marketing. Poți accepta tot, refuza sau alege preferințele.
                  Detalii în{" "}
                  <Link href="/cookies" className="text-blue-600 underline hover:text-blue-700">
                    Politica de cookies
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5 sm:justify-end">
              <button
                type="button"
                onClick={rejectAll}
                className="order-3 sm:order-1 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Refuză
              </button>
              <button
                type="button"
                onClick={() => setPrefsOpen(true)}
                className="order-2 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Preferințe
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="order-1 sm:order-3 inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                Acceptă cookie-urile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preferences modal */}
      {prefsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preferințe cookie-uri"
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="absolute inset-0 bg-black/50" onClick={() => (visible ? null : setPrefsOpen(false))} aria-hidden />
          <div className="relative w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Preferințe cookie-uri</h2>
              {!visible && (
                <button type="button" onClick={() => setPrefsOpen(false)} aria-label="Închide" className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="p-5 space-y-4">
              {CATEGORIES.map((cat) => {
                const checked = cat.locked ? true : prefs[cat.key as OptionalCategory];
                return (
                  <div key={cat.key} className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{cat.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{cat.description}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 mt-0.5">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={checked}
                        disabled={cat.locked}
                        onChange={(e) =>
                          setPrefs((p) => ({ ...p, [cat.key]: e.target.checked }))
                        }
                      />
                      <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer-checked:bg-blue-600 peer-disabled:opacity-60 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                    </label>
                  </div>
                );
              })}
            </div>

            <div className="p-5 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row gap-2.5 sm:justify-end sticky bottom-0 bg-white dark:bg-gray-900">
              <button
                type="button"
                onClick={rejectAll}
                className="order-3 sm:order-1 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Refuză tot
              </button>
              <button
                type="button"
                onClick={savePrefs}
                className="order-2 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Salvează preferințele
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="order-1 sm:order-3 inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                Acceptă tot
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
