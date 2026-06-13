"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/** Claim ("Ești tu?") and opt-out ("Nu sunt eu") actions for an unclaimed listing. */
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

  const remove = async () => {
    if (!confirm("Confirmi eliminarea acestei firme din listările HandyFlow?")) return;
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

  if (removed) return <span className="text-xs text-gray-400">Eliminată.</span>;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={claim}
        disabled={loading}
        className="text-xs font-medium text-blue-600 hover:underline disabled:opacity-50"
      >
        Ești tu? Revendică →
      </button>
      <button
        type="button"
        onClick={remove}
        disabled={loading}
        className="text-xs text-gray-400 hover:text-red-500 disabled:opacity-50"
      >
        Nu sunt eu
      </button>
    </div>
  );
}
