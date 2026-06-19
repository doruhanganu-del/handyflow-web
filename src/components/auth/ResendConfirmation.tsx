"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2, RefreshCw, CheckCircle2 } from "lucide-react";

const COOLDOWN = 120; // seconds — user can resend the confirmation email every 2 min

function mmss(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Resend-confirmation button with a 2-minute cooldown. The cooldown is seeded on
 * first view (an email was just sent at signup) and persisted in localStorage so
 * a page refresh doesn't reset the timer. Keyed per email.
 */
export function ResendConfirmation({ email }: { email: string }) {
  const storageKey = `hf_resend_until_${email.toLowerCase()}`;
  const untilRef = useRef(0);
  const [remaining, setRemaining] = useState(COOLDOWN);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);

  const startCooldown = useCallback(() => {
    const until = Date.now() + COOLDOWN * 1000;
    untilRef.current = until;
    try {
      localStorage.setItem(storageKey, String(until));
    } catch {}
    setRemaining(COOLDOWN);
  }, [storageKey]);

  // Seed/restore the cooldown and tick every second.
  useEffect(() => {
    let until = 0;
    try {
      const raw = localStorage.getItem(storageKey);
      until = raw ? parseInt(raw, 10) : 0;
    } catch {}
    if (!until || until <= Date.now()) {
      until = Date.now() + COOLDOWN * 1000;
      try {
        localStorage.setItem(storageKey, String(until));
      } catch {}
    }
    untilRef.current = until;

    const tick = () => setRemaining(Math.max(0, Math.ceil((untilRef.current - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [storageKey]);

  const resend = async () => {
    if (remaining > 0 || status === "sending") return;
    setStatus("sending");
    setMsg(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setStatus("error");
      setMsg(error.message || "Nu am putut retrimite. Mai încearcă în câteva minute.");
    } else {
      setStatus("sent");
      setMsg("Email retrimis. Verifică inbox-ul și folderul Spam.");
      startCooldown();
    }
  };

  const onCooldown = remaining > 0;

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={resend}
        disabled={onCooldown || status === "sending"}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl border-2 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 font-semibold hover:border-blue-400 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Se trimite…
          </>
        ) : onCooldown ? (
          <>Retrimite în {mmss(remaining)}</>
        ) : (
          <>
            <RefreshCw className="h-4 w-4" /> Retrimite email-ul de confirmare
          </>
        )}
      </button>

      {msg && (
        <p
          className={`text-sm flex items-center gap-1.5 ${
            status === "error" ? "text-red-500" : "text-green-600 dark:text-green-400"
          }`}
        >
          {status === "sent" && <CheckCircle2 className="h-4 w-4" />}
          {msg}
        </p>
      )}
      {onCooldown && status !== "sent" && (
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Nu a ajuns? Poți cere un email nou după expirarea timerului.
        </p>
      )}
    </div>
  );
}
