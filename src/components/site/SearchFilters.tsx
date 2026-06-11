"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Star, MapPin, Loader2, ChevronDown, Briefcase } from "lucide-react";

interface TradeOpt { slug: string; label: string; }
interface LocOpt { slug: string; name: string; county: string; }

const RATINGS = [
  { value: 0, label: "Oricare" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 4.5, label: "4.5" },
];

export function SearchFilters({
  allTrades,
  initialTrades = [],
  initialLocalities = [],
  initialRating = 0,
}: {
  allTrades: TradeOpt[];
  initialTrades?: string[];
  initialLocalities?: LocOpt[];
  initialRating?: number;
}) {
  const router = useRouter();
  const [trades, setTrades] = useState<string[]>(initialTrades);
  const [locs, setLocs] = useState<LocOpt[]>(initialLocalities);
  const [rating, setRating] = useState<number>(initialRating);
  const [tradesOpen, setTradesOpen] = useState(false);
  const tradesRef = useRef<HTMLDivElement>(null);

  const [q, setQ] = useState("");
  const [results, setResults] = useState<LocOpt[]>([]);
  const [loading, setLoading] = useState(false);
  const locBoxRef = useRef<HTMLDivElement>(null);

  // Debounced locality autocomplete.
  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/localities?q=${encodeURIComponent(q.trim())}`);
        const data = await res.json();
        setResults(data.localities ?? []);
      } catch {
        setResults([]);
      }
      setLoading(false);
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  // Close dropdowns on outside click.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (locBoxRef.current && !locBoxRef.current.contains(e.target as Node)) setResults([]);
      if (tradesRef.current && !tradesRef.current.contains(e.target as Node)) setTradesOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function toggleTrade(slug: string) {
    setTrades((t) => (t.includes(slug) ? t.filter((x) => x !== slug) : [...t, slug]));
  }
  function addLoc(l: LocOpt) {
    setLocs((cur) => (cur.some((x) => x.slug === l.slug) ? cur : [...cur, l]));
    setQ("");
    setResults([]);
  }
  function removeLoc(slug: string) {
    setLocs((cur) => cur.filter((x) => x.slug !== slug));
  }

  function search() {
    const params = new URLSearchParams();
    if (trades.length) params.set("meserii", trades.join(","));
    if (locs.length) params.set("localitati", locs.map((l) => l.slug).join(","));
    if (rating > 0) params.set("rating", String(rating));
    router.push(`/cauta?${params.toString()}`);
  }

  const selectedTradeLabels = allTrades.filter((t) => trades.includes(t.slug));

  return (
    <div>
      {/* Unified search bar */}
      <div className="flex flex-col lg:flex-row lg:items-stretch bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl divide-y lg:divide-y-0 lg:divide-x divide-gray-100 dark:divide-gray-700 p-2 gap-2 lg:gap-0">
        {/* Meserii */}
        <div className="relative flex-1 min-w-0" ref={tradesRef}>
          <button
            type="button"
            onClick={() => setTradesOpen((o) => !o)}
            className="w-full h-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left"
          >
            <Briefcase className="h-5 w-5 text-blue-600 flex-shrink-0" />
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-gray-400">Meserii</span>
              <span className="block text-sm text-gray-800 dark:text-gray-100 truncate">
                {trades.length === 0 ? "Toate meseriile" : `${trades.length} selectate`}
              </span>
            </span>
            <ChevronDown className="h-4 w-4 text-gray-400 ml-auto flex-shrink-0" />
          </button>
          {tradesOpen && (
            <div className="absolute z-30 mt-2 w-72 max-w-[90vw] max-h-72 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl p-2">
              {allTrades.map((t) => (
                <label
                  key={t.slug}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer text-sm"
                >
                  <input
                    type="checkbox"
                    checked={trades.includes(t.slug)}
                    onChange={() => toggleTrade(t.slug)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-700 dark:text-gray-200">{t.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Localități */}
        <div className="relative flex-1 min-w-0" ref={locBoxRef}>
          <div className="h-full flex items-center gap-3 px-4 py-2.5">
            <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-gray-400">Localități</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={locs.length ? `${locs.length} alese — adaugă…` : "Caută o localitate…"}
                className="w-full bg-transparent text-sm text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none"
              />
            </span>
            {loading && <Loader2 className="h-4 w-4 text-gray-400 animate-spin flex-shrink-0" />}
          </div>
          {results.length > 0 && (
            <div className="absolute z-30 mt-2 w-72 max-w-[90vw] max-h-64 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl p-1">
              {results.map((l) => (
                <button
                  key={l.slug}
                  type="button"
                  onClick={() => addLoc(l)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
                >
                  <span className="text-gray-800 dark:text-gray-100">{l.name}</span>
                  <span className="text-gray-400 ml-1.5 text-xs">{l.county}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recenzii */}
        <div className="flex items-center gap-3 px-4 py-2.5">
          <Star className="h-5 w-5 text-blue-600 flex-shrink-0" />
          <span>
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-gray-400">Recenzii</span>
            <span className="flex gap-1 mt-0.5">
              {RATINGS.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRating(r.value)}
                  className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    rating === r.value
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                      : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-300"
                  }`}
                >
                  {r.value > 0 && <Star className="h-3 w-3 fill-current" />}
                  {r.label}
                  {r.value > 0 && "+"}
                </button>
              ))}
            </span>
          </span>
        </div>

        {/* Caută */}
        <button
          type="button"
          onClick={search}
          className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors lg:self-stretch"
        >
          <Search className="h-5 w-5" /> Caută
        </button>
      </div>

      {/* Selected chips */}
      {(selectedTradeLabels.length > 0 || locs.length > 0) && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {selectedTradeLabels.map((t) => (
            <span key={t.slug} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg">
              {t.label}
              <button type="button" onClick={() => toggleTrade(t.slug)} aria-label="Elimină"><X className="h-3 w-3" /></button>
            </span>
          ))}
          {locs.map((l) => (
            <span key={l.slug} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg">
              <MapPin className="h-3 w-3" /> {l.name}
              <button type="button" onClick={() => removeLoc(l.slug)} aria-label="Elimină"><X className="h-3 w-3" /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
