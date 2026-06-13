"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

/** Danger-zone control: permanently delete the account (GDPR). Two-step confirm. */
export function DeleteAccountButton() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manageUrl, setManageUrl] = useState<string | null>(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);
    setManageUrl(null);
    const res = await fetch("/api/account/delete", { method: "POST" });
    if (res.status === 409) {
      // Active PRO subscription — must cancel first.
      const data = await res.json().catch(() => ({}));
      setManageUrl(data.managementUrl ?? null);
      setError("Ai un abonament PRO activ. Anulează-l întâi, apoi revino și șterge contul.");
      setLoading(false);
      return;
    }
    if (!res.ok) {
      setError(
        res.status === 503
          ? "Nu putem verifica abonamentul acum. Încearcă din nou în câteva minute."
          : "Ștergerea a eșuat. Încearcă din nou sau contactează-ne."
      );
      setLoading(false);
      return;
    }
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
      >
        <Trash2 className="h-4 w-4" /> Șterge contul
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 p-4">
      <p className="text-sm font-semibold text-red-700 dark:text-red-300 mb-2">
        Ștergi definitiv contul HandyFlow. Această acțiune este <strong>ireversibilă</strong>.
      </p>
      <p className="text-sm text-red-700 dark:text-red-300 mb-1">Vei pierde:</p>
      <ul className="list-disc pl-5 text-sm text-red-700 dark:text-red-300 space-y-0.5 mb-3">
        <li>profilul public și listarea din director;</li>
        <li>fotografiile, serviciile și certificările;</li>
        <li>recenziile primite și conversațiile/mesajele;</li>
        <li>orice istoric și date asociate contului.</li>
      </ul>
      <p className="text-sm text-red-700 dark:text-red-300 mb-3">
        Dacă ai un abonament PRO activ, anulează-l întâi. Scrie <strong>STERGE</strong> pentru a confirma.
      </p>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="STERGE"
        className="w-full mb-3 rounded-lg border border-red-300 dark:border-red-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
      />
      {error && <p className="text-xs text-red-600 mb-2">{error}</p>}
      {manageUrl && (
        <a
          href={manageUrl}
          className="inline-flex items-center justify-center min-h-[44px] px-5 mb-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          Anulează abonamentul PRO →
        </a>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={text !== "STERGE" || loading}
          onClick={handleDelete}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-50 transition-colors"
        >
          <Trash2 className="h-4 w-4" /> {loading ? "Se șterge…" : "Șterge definitiv"}
        </button>
        <button
          type="button"
          onClick={() => { setConfirming(false); setText(""); setError(null); }}
          className="min-h-[44px] px-5 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium"
        >
          Renunță
        </button>
      </div>
    </div>
  );
}
