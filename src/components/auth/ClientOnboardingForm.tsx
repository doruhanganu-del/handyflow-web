"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

/**
 * Minimal onboarding for CLIENT accounts: just name + optional company.
 * (Professionals use the multi-step OnboardingForm.) Clients land in /mesaje.
 */
export function ClientOnboardingForm({
  userId,
  initialName,
}: {
  userId: string;
  initialName: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [company, setCompany] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Introdu numele tău.");
      return;
    }
    setSaving(true);
    setError(null);
    const supabase = createClient();

    const [profileRes, metaRes] = await Promise.all([
      supabase
        .from("web_profiles")
        .update({ display_name: name.trim(), company: company.trim() || null })
        .eq("user_id", userId),
      supabase
        .from("user_meta")
        .update({ onboarding_completed: true })
        .eq("user_id", userId),
    ]);

    const firstError = profileRes.error ?? metaRes.error;
    if (firstError) {
      setError("Eroare la salvare. Încearcă din nou.");
      setSaving(false);
      return;
    }
    router.push("/mesaje");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        label="Nume și prenume"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ion Popescu"
      />
      <Input
        label="Companie (opțional)"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        placeholder="ex: Firma SRL"
      />

      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <Button type="submit" loading={saving} size="lg" className="w-full">
        Finalizează ✓
      </Button>
    </form>
  );
}
