"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Star, Check, X, Trash2, MessageSquareQuote } from "lucide-react";

type ReviewStatus = "pending" | "approved" | "rejected";

interface Review {
  id: string;
  author_name: string;
  rating: number;
  comment: string | null;
  status: ReviewStatus;
  created_at: string;
}

const STATUS_BADGE: Record<ReviewStatus, { label: string; variant: "yellow" | "green" | "red" }> = {
  pending: { label: "În așteptare", variant: "yellow" },
  approved: { label: "Publicată", variant: "green" },
  rejected: { label: "Refuzată", variant: "red" },
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
        />
      ))}
    </div>
  );
}

export function ReviewsManager({ initialReviews }: { initialReviews: Review[] }) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [busy, setBusy] = useState<string | null>(null);

  async function setStatus(id: string, status: ReviewStatus) {
    setBusy(id);
    const supabase = createClient();
    const { error } = await supabase.from("reviews").update({ status }).eq("id", id);
    if (!error) setReviews((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    setBusy(null);
  }

  async function handleDelete(id: string) {
    setBusy(id);
    const supabase = createClient();
    setReviews((r) => r.filter((x) => x.id !== id));
    await supabase.from("reviews").delete().eq("id", id);
    setBusy(null);
  }

  const pending = reviews.filter((r) => r.status === "pending");
  const others = reviews.filter((r) => r.status !== "pending");

  function ReviewCard({ review }: { review: Review }) {
    const isBusy = busy === review.id;
    return (
      <li className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="font-medium text-gray-900 dark:text-white">{review.author_name}</div>
          <Badge variant={STATUS_BADGE[review.status].variant}>
            {STATUS_BADGE[review.status].label}
          </Badge>
        </div>
        <Stars rating={review.rating} />
        {review.comment && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{review.comment}</p>
        )}
        <div className="flex flex-wrap gap-2 mt-3">
          {review.status !== "approved" && (
            <button
              onClick={() => setStatus(review.id, "approved")}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 hover:bg-green-100 disabled:opacity-50"
            >
              <Check className="h-4 w-4" /> Publică
            </button>
          )}
          {review.status !== "rejected" && (
            <button
              onClick={() => setStatus(review.id, "rejected")}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 disabled:opacity-50"
            >
              <X className="h-4 w-4" /> Refuză
            </button>
          )}
          <button
            onClick={() => handleDelete(review.id)}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 ml-auto"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </li>
    );
  }

  if (reviews.length === 0) {
    return (
      <Card>
        <div className="flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500">
          <MessageSquareQuote className="h-10 w-10 mb-2" />
          <p className="text-sm">Nicio recenzie încă. Cere clienților tăi o recenzie!</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">
          În așteptarea moderării ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Nimic de moderat acum.</p>
        ) : (
          <ul className="space-y-3">
            {pending.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </ul>
        )}
      </Card>

      {others.length > 0 && (
        <Card>
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Moderate</h2>
          <ul className="space-y-3">
            {others.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
