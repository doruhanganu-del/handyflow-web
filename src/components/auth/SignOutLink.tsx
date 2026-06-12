"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/** Signs out the current session and returns to the login page. */
export function SignOutLink({ className }: { className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const onClick = async () => {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={className ?? "text-sm text-gray-400 hover:text-blue-600 underline disabled:opacity-60"}
    >
      {loading ? "Se deconectează…" : "Nu ești tu? Schimbă contul"}
    </button>
  );
}
