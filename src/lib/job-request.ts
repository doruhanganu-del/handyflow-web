import { z } from "zod";
import { TRADE_LABELS, type TradeType } from "@/types";
import { tradeLabel } from "@/lib/trades";

// ---------------------------------------------------------------------------
// Option lists for the request modal. Kept here so the form, the API validation
// and the email template all read from one source of truth.
// ---------------------------------------------------------------------------

export const PROPERTY_TYPES = [
  { value: "apartament", label: "Apartament" },
  { value: "casa", label: "Casă / Vilă" },
  { value: "spatiu-comercial", label: "Spațiu comercial / Birou" },
  { value: "hala-industriala", label: "Hală industrială" },
  { value: "teren", label: "Teren / Curte" },
  { value: "altele", label: "Altele" },
] as const;

export const SIZE_BANDS = [
  { value: "15-30", label: "15 – 30 m²" },
  { value: "31-50", label: "31 – 50 m²" },
  { value: "51-100", label: "51 – 100 m²" },
  { value: "101-200", label: "101 – 200 m²" },
  { value: "201-500", label: "201 – 500 m²" },
  { value: "500+", label: "Peste 500 m²" },
] as const;

export const URGENCY_OPTIONS = [
  { value: "urgent", label: "Urgent (cât mai repede)" },
  { value: "1-saptamana", label: "În ~1 săptămână" },
  { value: "1-luna", label: "În ~1 lună" },
  { value: "flexibil", label: "Sunt flexibil" },
] as const;

const PROPERTY_VALUES = PROPERTY_TYPES.map((p) => p.value) as [string, ...string[]];
const SIZE_VALUES = SIZE_BANDS.map((s) => s.value) as [string, ...string[]];
const URGENCY_VALUES = URGENCY_OPTIONS.map((u) => u.value) as [string, ...string[]];
const TRADE_VALUES = Object.keys(TRADE_LABELS) as [TradeType, ...TradeType[]];

const PHONE_RE = /^(\+?\d[\d\s().-]{6,18}\d)$/;

// ---------------------------------------------------------------------------
// Validation schema — shared by the client form and the API route.
// ---------------------------------------------------------------------------

export const jobRequestSchema = z.object({
  city: z.string().trim().min(1, "Alege localitatea"),
  county: z.string().trim().min(1, "Alege localitatea"),
  propertyType: z.enum(PROPERTY_VALUES, { message: "Alege tipul proprietății" }),
  trades: z
    .array(z.enum(TRADE_VALUES))
    .min(1, "Alege cel puțin o lucrare")
    .max(6, "Maxim 6 tipuri de lucrare"),
  sizeBand: z.enum(SIZE_VALUES, { message: "Alege suprafața aproximativă" }),
  urgency: z.enum(URGENCY_VALUES).optional(),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  budget: z.string().trim().max(60).optional().or(z.literal("")),
  email: z.string().trim().email("Email invalid").max(200),
  phone: z.string().trim().regex(PHONE_RE, "Telefon invalid"),
  consent: z.literal(true, { message: "Trebuie să accepți prelucrarea datelor" }),
  // Honeypot — must stay empty. Bots that fill it are silently dropped.
  company: z.string().max(0).optional().or(z.literal("")),
});

export type JobRequestInput = z.infer<typeof jobRequestSchema>;

// ---------------------------------------------------------------------------
// Human labels (for the email + success copy).
// ---------------------------------------------------------------------------

export function propertyLabel(value: string): string {
  return PROPERTY_TYPES.find((p) => p.value === value)?.label ?? value;
}
export function sizeLabel(value: string): string {
  return SIZE_BANDS.find((s) => s.value === value)?.label ?? value;
}
export function urgencyLabel(value?: string): string {
  return URGENCY_OPTIONS.find((u) => u.value === value)?.label ?? "Nespecificat";
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** HTML email sent to each matched professional. */
export function renderLeadEmail(input: {
  city: string;
  county: string;
  propertyType: string;
  trades: string[];
  sizeBand: string;
  urgency?: string;
  title?: string;
  description?: string;
  budget?: string;
  email: string;
  phone: string;
}): { subject: string; html: string } {
  const tradeNames = input.trades.map((t) => tradeLabel(t));
  const where = input.county && input.county !== input.city
    ? `${input.city}, ${input.county}`
    : input.city;
  const subject = `Cerere nouă: ${tradeNames.join(", ")} în ${input.city}`;

  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 12px;color:#6b7280;font-size:13px;white-space:nowrap;vertical-align:top">${esc(label)}</td>` +
    `<td style="padding:6px 12px;color:#111827;font-size:14px;font-weight:600">${value}</td></tr>`;

  const rows = [
    row("Localitate", esc(where)),
    row("Tip proprietate", esc(propertyLabel(input.propertyType))),
    row("Lucrări dorite", tradeNames.map(esc).join(", ")),
    row("Suprafață aprox.", esc(sizeLabel(input.sizeBand))),
    row("Termen", esc(urgencyLabel(input.urgency))),
    input.budget ? row("Buget orientativ", esc(input.budget)) : "",
    input.title ? row("Titlu", esc(input.title)) : "",
  ].join("");

  const desc = input.description
    ? `<p style="margin:16px 0 0;padding:12px 16px;background:#f9fafb;border-radius:10px;color:#374151;font-size:14px;line-height:1.6;white-space:pre-wrap">${esc(input.description)}</p>`
    : "";

  const html = `
  <div style="max-width:560px;margin:0 auto;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif">
    <div style="background:#2563eb;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0">
      <div style="font-size:13px;opacity:.9">HandyFlow · Cerere nouă de la un client</div>
      <div style="font-size:20px;font-weight:700;margin-top:4px">${esc(tradeNames.join(", "))} în ${esc(where)}</div>
    </div>
    <div style="border:1px solid #e5e7eb;border-top:none;border-radius:0 0 14px 14px;padding:20px 12px">
      <table style="width:100%;border-collapse:collapse">${rows}</table>
      ${desc}
      <div style="margin-top:20px;padding:16px;background:#eff6ff;border-radius:10px">
        <div style="font-size:13px;color:#1e40af;font-weight:700;margin-bottom:8px">Contact client</div>
        <div style="font-size:15px;color:#111827">
          📞 <a href="tel:${esc(input.phone)}" style="color:#2563eb;text-decoration:none">${esc(input.phone)}</a><br/>
          ✉️ <a href="mailto:${esc(input.email)}" style="color:#2563eb;text-decoration:none">${esc(input.email)}</a>
        </div>
        <div style="font-size:12px;color:#6b7280;margin-top:10px">
          Contactează clientul direct. Ai primit acest mail pentru că ești listat ca
          <b>${esc(tradeNames.join(" / "))}</b> în zona <b>${esc(where)}</b> pe HandyFlow.
        </div>
      </div>
    </div>
  </div>`;

  return { subject, html };
}
