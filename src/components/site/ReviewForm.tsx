"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Star, CheckCircle } from "lucide-react";

/**
 * Account-based review form. Only rendered when the viewer is a logged-in client
 * who has marked a hire for this professional (gating enforced server-side and by RLS).
 */
export function ReviewForm({
  professionalUserId,
  clientUserId,
  authorName,
}: {
  professionalUserId: string;
  clientUserId: string;
  authorName: string;
}) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const comment = (e.currentTarget.elements.namedItem("comment") as HTMLTextAreaElement).value.trim();
    if (rating < 1) {
      setError("Alege un rating.");
      return;
    }

    setStatus("sending");
    const supabase = createClient();
    const { error: insErr } = await supabase.from("reviews").insert({
      professional_user_id: professionalUserId,
      client_user_id: clientUserId,
      author_name: authorName,
      rating,
      comment: comment || null,
      status: "pending",
    });

    if (insErr) {
      setStatus("error");
      setError(
        insErr.code === "23505"
          ? "Ai lăsat deja o recenzie pentru acest meșter."
          : "Nu am putut trimite recenzia. Încearcă din nou."
      );
      return;
    }
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-900/20 p-6 text-center">
        <CheckCircle className="h-9 w-9 text-green-500 mx-auto mb-2" />
        <p className="font-semibold text-gray-900 dark:text-white">Mulțumim pentru recenzie!</p>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Va fi publicată după ce meșterul o aprobă.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Evaluarea ta (ca {authorName})
        </label>
        <div className="flex gap-1">
          {Array.from({ length: 5 }).map((_, i) => {
            const value = i + 1;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                onMouseEnter={() => setHover(value)}
                onMouseLeave={() => setHover(0)}
                className="p-1"
                aria-label={`${value} stele`}
              >
                <Star
                  className={`h-7 w-7 transition-colors ${
                    value <= (hover || rating)
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-300 dark:text-gray-600"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="comment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Comentariu (opțional)
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={4}
          maxLength={1000}
          placeholder="Cum a fost colaborarea?"
          className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
        />
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors"
      >
        {status === "sending" ? "Se trimite…" : "Trimite recenzia"}
      </button>
    </form>
  );
}
