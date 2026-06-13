"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BadgeAlert } from "lucide-react";

/** Footer for an unclaimed listing: claim CTA + a small removal-request link. */
export function ListingActions({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [removed, setRemoved] = useState(false);

  const claim = async () => {
    setLoading(true);
    const {
      data: { user },
    } = await createClient().auth.getUser();
    if (!user) {
      router.push("/auth/register?role=professional");
      return;
    }
    const res = await fetch("/api/listings/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/dashboard/profile");
      router.refresh();
    } else if (res.status === 401) {
      router.push("/auth/register?role=professional");
    } else {
      alert("Nu am putut revendica listarea.");
    }
  };

  const requestRemoval = async () => {
    if (!confirm("Trimitem o solicitare de ștergere a acestui profil. Continui?")) return;
    setLoading(true);
    const res = await fetch("/api/listings/remove", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setLoading(false);
    if (res.ok) setRemoved(true);
    else alert("Eroare. Încearcă din nou.");
  };

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
          <BadgeAlert className="h-3.5 w-3.5" /> Listare neconfirmată
        </span>
        {!removed && (
          <button
            type="button"
            onClick={claim}
            disabled={loading}
            className="text-xs font-medium text-blue-600 hover:underline disabled:opacity-50"
          >
            Ești tu? Revendică →
          </button>
        )}
      </div>
      <div className="mt-1.5">
        {removed ? (
          <span className="text-[11px] text-gray-400">Solicitare trimisă.</span>
        ) : (
          <button
            type="button"
            onClick={requestRemoval}
            disabled={loading}
            className="text-[11px] text-gray-400 hover:text-red-500 disabled:opacity-50"
          >
            Solicită ștergerea acestui profil
          </button>
        )}
      </div>
    </>
  );
}
