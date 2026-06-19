"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, CheckCircle2, ArrowRight, Loader2, Send, ReceiptText } from "lucide-react";
import { LocalityPicker } from "@/components/site/LocalityPicker";
import { Input } from "@/components/ui/Input";
import { TRADES } from "@/lib/trades";
import {
  jobRequestSchema,
  PROPERTY_TYPES,
  SIZE_BANDS,
  URGENCY_OPTIONS,
} from "@/lib/job-request";

type Errors = Record<string, string | undefined>;

interface SuccessState {
  matchedCount: number;
  redirectUrl: string;
  city: string;
}

const Chip = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors ${
      active
        ? "border-blue-500 bg-blue-600 text-white shadow-sm"
        : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:border-blue-400 hover:text-blue-600"
    }`}
  >
    {children}
  </button>
);

const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{children}</label>
);

export function JobRequestModal({
  label = "Cere o ofertă gratuit",
  className,
  floating = false,
}: {
  label?: string;
  className?: string;
  /** Render the trigger as a fixed floating action button (bottom-right). */
  floating?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [locality, setLocality] = useState<{ city: string; county: string } | null>(null);
  const [propertyType, setPropertyType] = useState("");
  const [trades, setTrades] = useState<string[]>([]);
  const [sizeBand, setSizeBand] = useState("");
  const [urgency, setUrgency] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState(""); // honeypot

  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessState | null>(null);

  function reset() {
    setLocality(null);
    setPropertyType("");
    setTrades([]);
    setSizeBand("");
    setUrgency("");
    setTitle("");
    setDescription("");
    setBudget("");
    setEmail("");
    setPhone("");
    setConsent(false);
    setErrors({});
    setServerError(null);
    setSuccess(null);
  }

  function close() {
    setOpen(false);
    // Keep success visible if user reopens; otherwise reset for a fresh form.
    if (!success) setErrors({});
  }

  function toggleTrade(slug: string) {
    setTrades((prev) =>
      prev.includes(slug) ? prev.filter((t) => t !== slug) : prev.length < 6 ? [...prev, slug] : prev
    );
  }

  async function submit() {
    setServerError(null);
    const payload = {
      city: locality?.city ?? "",
      county: locality?.county ?? "",
      propertyType,
      trades,
      sizeBand,
      urgency: urgency || undefined,
      title,
      description,
      budget,
      email,
      phone,
      consent,
      company,
    };

    const result = jobRequestSchema.safeParse(payload);
    if (!result.success) {
      const fieldErrors: Errors = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/job-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error ?? "A apărut o eroare. Încearcă din nou.");
      } else {
        setSuccess({
          matchedCount: data.matchedCount ?? 0,
          redirectUrl: data.redirectUrl ?? "/cauta",
          city: payload.city,
        });
      }
    } catch {
      setServerError("Conexiune eșuată. Verifică internetul și încearcă din nou.");
    } finally {
      setSubmitting(false);
    }
  }

  const openModal = () => {
    if (success) reset();
    setOpen(true);
  };

  return (
    <>
      {floating ? (
        <button
          type="button"
          onClick={openModal}
          aria-label={label}
          className="group fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-[90] inline-flex items-center gap-2 h-14 px-4 sm:px-5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-600/30 transition-all hover:-translate-y-0.5"
        >
          <span className="relative flex items-center justify-center">
            {/* gentle attention pulse */}
            <span className="absolute inline-flex h-9 w-9 rounded-full bg-blue-400 opacity-60 animate-ping" />
            <ReceiptText className="relative h-6 w-6" />
          </span>
          <span className="hidden sm:inline pr-1">{label}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={openModal}
          className={
            className ??
            "inline-flex items-center justify-center gap-2 min-h-[48px] px-7 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
          }
        >
          <Send className="h-4 w-4" /> {label}
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={close}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {success ? "Cerere trimisă" : "Spune-ne ce lucrare ai nevoie"}
              </h3>
              <button type="button" onClick={close} aria-label="Închide">
                <X className="h-6 w-6 text-gray-400 hover:text-gray-600" />
              </button>
            </div>

            {success ? (
              <div className="px-6 py-8 text-center">
                <CheckCircle2 className="h-14 w-14 text-green-500 mx-auto mb-4" />
                {success.matchedCount > 0 ? (
                  <p className="text-gray-700 dark:text-gray-200">
                    Am trimis cererea ta către{" "}
                    <b className="text-blue-600">{success.matchedCount}</b>{" "}
                    {success.matchedCount === 1 ? "meseriaș" : "meseriași"} din{" "}
                    <b>{success.city}</b>. Te vor contacta direct la telefon sau email.
                  </p>
                ) : (
                  <p className="text-gray-700 dark:text-gray-200">
                    Cererea ta a fost înregistrată. Momentan nu am găsit un meseriaș
                    disponibil pe email în <b>{success.city}</b>, dar îți arătăm mai jos
                    toți specialiștii din zonă pe care îi poți contacta direct.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push(success.redirectUrl);
                  }}
                  className="mt-6 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors w-full"
                >
                  Vezi meseriașii din zonă <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="px-6 py-5 space-y-5 bg-gray-100 dark:bg-gray-900">
                {/* Locality */}
                <div>
                  <LocalityPicker value={locality} onChange={setLocality} label="Localitatea lucrării" />
                  {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                </div>

                {/* Property type */}
                <div className="flex flex-col gap-2">
                  <FieldLabel>Ce fel de proprietate?</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {PROPERTY_TYPES.map((p) => (
                      <Chip key={p.value} active={propertyType === p.value} onClick={() => setPropertyType(p.value)}>
                        {p.label}
                      </Chip>
                    ))}
                  </div>
                  {errors.propertyType && <p className="text-xs text-red-500">{errors.propertyType}</p>}
                </div>

                {/* Trades (multi) */}
                <div className="flex flex-col gap-2">
                  <FieldLabel>Ce lucrări dorești? (poți alege mai multe)</FieldLabel>
                  <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                    {TRADES.map((t) => (
                      <Chip key={t.slug} active={trades.includes(t.slug)} onClick={() => toggleTrade(t.slug)}>
                        {t.label}
                      </Chip>
                    ))}
                  </div>
                  {errors.trades && <p className="text-xs text-red-500">{errors.trades}</p>}
                </div>

                {/* Size */}
                <div className="flex flex-col gap-2">
                  <FieldLabel>Cât de mare e lucrarea? (suprafață aprox.)</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {SIZE_BANDS.map((s) => (
                      <Chip key={s.value} active={sizeBand === s.value} onClick={() => setSizeBand(s.value)}>
                        {s.label}
                      </Chip>
                    ))}
                  </div>
                  {errors.sizeBand && <p className="text-xs text-red-500">{errors.sizeBand}</p>}
                </div>

                {/* Urgency (optional) */}
                <div className="flex flex-col gap-2">
                  <FieldLabel>Când ai nevoie? (opțional)</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {URGENCY_OPTIONS.map((u) => (
                      <Chip key={u.value} active={urgency === u.value} onClick={() => setUrgency(urgency === u.value ? "" : u.value)}>
                        {u.label}
                      </Chip>
                    ))}
                  </div>
                </div>

                {/* Optional details */}
                <Input
                  label="Titlu scurt (opțional)"
                  placeholder="Ex: Renovare baie completă"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                />
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>Detalii despre lucrare (opțional)</FieldLabel>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    maxLength={2000}
                    placeholder="Descrie pe scurt ce trebuie făcut, materiale, termene…"
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
                <Input
                  label="Buget orientativ (opțional)"
                  placeholder="Ex: 5.000 – 8.000 RON"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  maxLength={60}
                />

                {/* Contact */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Email"
                    type="email"
                    placeholder="email@exemplu.ro"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={errors.email}
                  />
                  <Input
                    label="Telefon"
                    type="tel"
                    placeholder="07xx xxx xxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    error={errors.phone}
                  />
                </div>

                {/* Honeypot — visually hidden, off accessibility tree */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }}
                />

                {/* Consent */}
                <label className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    Sunt de acord ca datele mele să fie transmise meseriașilor relevanți pentru
                    a fi contactat. Vezi{" "}
                    <a href="/confidentialitate" target="_blank" className="text-blue-600 hover:underline">
                      politica de confidențialitate
                    </a>
                    .
                  </span>
                </label>
                {errors.consent && <p className="text-xs text-red-500 -mt-2">{errors.consent}</p>}

                {serverError && (
                  <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
                    {serverError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={submit}
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Se trimite…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" /> Trimite cererea
                    </>
                  )}
                </button>
                <p className="text-xs text-center text-gray-400">
                  Gratuit pentru clienți. Trimitem cererea ta meseriașilor potriviți din localitate.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
