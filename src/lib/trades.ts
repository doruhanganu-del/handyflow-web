import { TRADE_LABELS, type TradeType } from "@/types";

export interface Trade {
  slug: TradeType;
  label: string;
}

/** All trades in display order. */
export const TRADES: Trade[] = (Object.entries(TRADE_LABELS) as [TradeType, string][]).map(
  ([slug, label]) => ({ slug, label })
);

/** Trades shown in the directory index grid (includes the "Alte servicii" catch-all, listed last). */
export const INDEX_TRADES: Trade[] = TRADES;

export function isValidTradeSlug(slug: string): slug is TradeType {
  return slug in TRADE_LABELS;
}

export function tradeLabel(slug: string): string {
  return (TRADE_LABELS as Record<string, string>)[slug] ?? slug;
}

/** URL-safe slug: strip diacritics, lowercase, non-alphanumerics -> hyphens. */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Location slug from county + city, e.g. ("Prahova", "Ploiesti") -> "prahova-ploiesti".
 * Returns null when there is no city to anchor the location.
 */
export function locationSlug(county?: string | null, city?: string | null): string | null {
  const parts = [county, city].map((p) => (p ? slugify(p) : "")).filter(Boolean);
  if (parts.length === 0) return null;
  return parts.join("-");
}

/** Human label for a location, e.g. "Ploiesti, Prahova". Skips the county when
 *  the city already embeds it (e.g. "Bucuresti - Sectorul 4"). */
export function locationLabel(county?: string | null, city?: string | null): string {
  const cityS = (city ?? "").trim();
  const countyS = (county ?? "").trim();
  if (!cityS) return countyS;
  if (!countyS) return cityS;
  const a = slugify(cityS);
  const b = slugify(countyS);
  if (a === b || a.startsWith(`${b}-`)) return cityS;
  return `${cityS}, ${countyS}`;
}
