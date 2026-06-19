"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { LocalityPicker } from "@/components/site/LocalityPicker";
import { TRADE_LABELS, type TradeType } from "@/types";
import { slugify } from "@/lib/utils";
import { CheckCircle } from "lucide-react";

const schema = z.object({
  display_name: z.string().min(2, "Minim 2 caractere"),
  trades: z.array(z.string()).min(1, "Alege cel puțin o meserie"),
  city: z.string().min(2, "Introdu orașul"),
  county: z.string().min(2, "Introdu județul"),
  country: z.string().min(1),
  phone: z.string().optional(),
  preferred_currency: z.enum(["RON", "EUR", "GBP"]),
  communication_tone: z.enum(["tu", "dumneavoastra"]),
});

type FormData = z.infer<typeof schema>;

const STEPS = ["Profil", "Locație", "Preferințe"] as const;

interface Props {
  userId: string;
  role: string;
  initialTrades?: string[];
  initialName?: string;
}

export function OnboardingForm({ userId, role, initialTrades, initialName }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isProfessional = role === "professional";

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      trades: initialTrades && initialTrades.length > 0 ? initialTrades : ["electrician"],
      country: "RO" as string,
      preferred_currency: "RON" as const,
      communication_tone: "dumneavoastra" as const,
      display_name: initialName ?? "",
      city: "",
      county: "",
    },
  });

  const goToStep = (s: number) => {
    setError(null);
    setStep(s);
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    setError(null);
    const supabase = createClient();

    const slug = slugify(`${data.display_name}-${data.city}-${Math.random().toString(36).slice(2, 6)}`);

    const [profileRes, metaRes] = await Promise.all([
      supabase.from("web_profiles").update({
        display_name: data.display_name,
        trade: data.trades[0],
        trades: data.trades,
        city: data.city,
        county: data.county,
        country: data.country,
        phone: data.phone ?? null,
        slug,
      }).eq("user_id", userId),

      supabase.from("user_meta").update({
        onboarding_completed: true,
        preferred_currency: data.preferred_currency,
        communication_tone: data.communication_tone,
      }).eq("user_id", userId),
    ]);

    const firstError = profileRes.error ?? metaRes.error;
    if (firstError) {
      setError("Eroare la salvare. Încearcă din nou.");
      setSaving(false);
      return;
    }

    router.push("/dashboard");
  };

  // Submit blocked by validation: jump to the step holding the offending field
  // and surface a clear message (otherwise the button looks like it does nothing).
  const onInvalid = (errs: FieldErrors<FormData>) => {
    if (errs.display_name || errs.trades || errs.phone) {
      setStep(0);
      setError("Completează numele și alege cel puțin o meserie.");
    } else if (errs.city || errs.county || errs.country) {
      setStep(1);
      setError("Alege localitatea din listă (apasă pe rezultat).");
    } else {
      setError("Verifică datele introduse și încearcă din nou.");
    }
  };

  const tradeOptions = Object.entries(TRADE_LABELS).map(([v, l]) => ({ value: v, label: l }));

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex flex-col gap-6">
      {/* Validation/save error — visible on every step */}
      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}
      {/* Step indicator */}
      <div className="flex gap-2 mb-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1 flex flex-col items-center gap-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${i < step ? "bg-green-500 text-white" : i === step ? "bg-blue-600 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-500"}`}>
              {i < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">{s}</span>
          </div>
        ))}
      </div>

      {/* Step 0: Profil */}
      {step === 0 && (
        <>
          <Input label="Nume și prenume" error={errors.display_name?.message} {...register("display_name")} />
          {isProfessional && (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Meserii <span className="text-gray-400 font-normal">(poți alege mai multe)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5 max-h-56 overflow-y-auto rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-2">
                {tradeOptions.map((o) => {
                  const checked = (watch("trades") ?? []).includes(o.value);
                  return (
                    <label
                      key={o.value}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 text-sm text-gray-700 dark:text-gray-200"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const cur = watch("trades") ?? [];
                          const next = cur.includes(o.value)
                            ? cur.filter((t) => t !== o.value)
                            : [...cur, o.value];
                          setValue("trades", next, { shouldValidate: true });
                        }}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      {o.label}
                    </label>
                  );
                })}
              </div>
              {errors.trades && <p className="text-xs text-red-500">{errors.trades.message}</p>}
            </div>
          )}
          <Input label="Telefon (opțional)" type="tel" placeholder="+40 700 000 000" {...register("phone")} />
          <Button type="button" onClick={() => goToStep(1)} size="lg" className="w-full">Continuă →</Button>
        </>
      )}

      {/* Step 1: Locatie */}
      {step === 1 && (
        <>
          <LocalityPicker
            label="Localitatea"
            value={watch("city") ? { city: watch("city"), county: watch("county") } : null}
            onChange={(loc) => {
              setValue("city", loc?.city ?? "", { shouldValidate: true });
              setValue("county", loc?.county ?? "", { shouldValidate: true });
            }}
          />
          {(errors.city || errors.county) && (
            <p className="-mt-3 text-sm text-red-600">Alege localitatea din listă.</p>
          )}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Țara</label>
            <select className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm min-h-[44px]" {...register("country")}>
              <option value="RO">România</option>
              <option value="MD">Republica Moldova</option>
            </select>
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => goToStep(0)} size="lg" className="flex-1">← Înapoi</Button>
            <Button type="button" onClick={() => goToStep(2)} size="lg" className="flex-1">Continuă →</Button>
          </div>
        </>
      )}

      {/* Step 2: Preferinte */}
      {step === 2 && (
        <>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Moneda preferată</label>
            <select className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm min-h-[44px]" {...register("preferred_currency")}>
              <option value="RON">RON (leu românesc)</option>
              <option value="EUR">EUR (euro)</option>
              <option value="GBP">GBP (liră sterlină)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Ton comunicare cu clienți</label>
            <select className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm min-h-[44px]" {...register("communication_tone")}>
              <option value="dumneavoastra">Formal — Dumneavoastră</option>
              <option value="tu">Informal — Tu</option>
            </select>
            <p className="text-xs text-gray-500 dark:text-gray-400">Aplică la ofertele generate automat. Poți schimba per ofertă.</p>
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => goToStep(1)} size="lg" className="flex-1">← Înapoi</Button>
            <Button type="submit" loading={saving} size="lg" className="flex-1">Finalizează ✓</Button>
          </div>
        </>
      )}
    </form>
  );
}
