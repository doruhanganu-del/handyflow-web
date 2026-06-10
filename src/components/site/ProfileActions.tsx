"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { MessageCircle, CheckCircle, Check } from "lucide-react";

interface Props {
  professionalUserId: string;
  /** Logged-in client's user id, or null if not a logged-in client. */
  clientUserId: string | null;
  hasHired: boolean;
  loginHref: string;
}

export function ProfileActions({ professionalUserId, clientUserId, hasHired, loginHref }: Props) {
  const router = useRouter();
  const [hiring, setHiring] = useState(false);
  const [chatting, setChatting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleHire() {
    if (!clientUserId) return;
    setHiring(true);
    setError(null);
    const supabase = createClient();
    const { error: insErr } = await supabase
      .from("hires")
      .insert({ client_user_id: clientUserId, professional_user_id: professionalUserId });
    setHiring(false);
    if (insErr && insErr.code !== "23505") {
      setError("Nu am putut salva alegerea. Încearcă din nou.");
      return;
    }
    router.refresh();
  }

  async function handleChat() {
    if (!clientUserId) return;
    setChatting(true);
    setError(null);
    const supabase = createClient();

    const { data: existing } = await supabase
      .from("conversations")
      .select("id")
      .eq("client_user_id", clientUserId)
      .eq("professional_user_id", professionalUserId)
      .maybeSingle();

    let conversationId = existing?.id as string | undefined;
    if (!conversationId) {
      const { data: created, error: insErr } = await supabase
        .from("conversations")
        .insert({ client_user_id: clientUserId, professional_user_id: professionalUserId })
        .select("id")
        .single();
      if (insErr || !created) {
        setChatting(false);
        setError("Nu am putut deschide conversația.");
        return;
      }
      conversationId = created.id;
    }
    router.push(`/mesaje/${conversationId}`);
  }

  // Not a logged-in client → invite to sign in (viewing/contact info stays free).
  if (!clientUserId) {
    return (
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href={loginHref}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
        >
          <MessageCircle className="h-5 w-5" /> Trimite mesaj
        </Link>
        <Link
          href={loginHref}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border-2 border-gray-200 dark:border-gray-600 hover:border-blue-400 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-colors"
        >
          <Check className="h-5 w-5" /> Am ales acest meșter
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleChat}
          disabled={chatting}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors"
        >
          <MessageCircle className="h-5 w-5" /> {chatting ? "Se deschide…" : "Trimite mesaj"}
        </button>

        {hasHired ? (
          <span className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 font-semibold rounded-xl border border-green-200 dark:border-green-900/40">
            <CheckCircle className="h-5 w-5" /> Ai ales acest meșter
          </span>
        ) : (
          <button
            onClick={handleHire}
            disabled={hiring}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border-2 border-gray-200 dark:border-gray-600 hover:border-green-400 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-colors disabled:opacity-60"
          >
            <Check className="h-5 w-5" /> {hiring ? "Se salvează…" : "Am ales acest meșter"}
          </button>
        )}
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
