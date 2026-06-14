"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X, MapPin, Loader2, ChevronDown, Briefcase } from "lucide-react";

interface TradeOpt { slug: string; label: string; }
interface LocOpt { slug: string; name: string; county: string; }

export function SearchFilters({
  allTrades,
  initialTrades = [],
  initialLocalities = [],
}: {
  allTrades: TradeOpt[];
  initialTrades?: string[];
  initialLocalities?: LocOpt[];
}) {
  const router = useRouter();
  const [trades, setTrades] = useState<string[]>(initialTrades);
  const [locs, setLocs] = useState<LocOpt[]>(initialLocalities);
  const [tradesOpen, setTradesOpen] = useState(false);
  const tradesRef = useRef<HTMLDivElement>(null);

  const [q, setQ] = useState("");
  const [results, setResults] = useState<LocOpt[]>([]);
  const [loading, setLoading] = useState(false);
  const [allLocalities, setAllLocalities] = useState<LocOpt[]>([]);
  const [locOpen, setLocOpen] = useState(false);
  const locBoxRef = useRef<HTMLDivElement>(null);

  // Load the directory's existing localities once (search is restricted to these).
  useEffect(() => {
    setLoading(true);
    fetch("/api/localities/directory")
      .then((r) => r.json())
      .then((d) => setAllLocalities(d.localities ?? []))
      .catch(() => setAllLocalities([]))
      .finally(() => setLoading(false));
  }, []);

  // Filter the directory localities client-side as the user types (diacritic-insensitive).
  useEffect(() => {
    const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const term = norm(q.trim());
    if (term.length < 2) {
      setResults([]);
      return;
    }
    setResults(
      allLocalities
        .filter((l) => norm(l.name).includes(term) || norm(l.county).includes(term))
        .slice(0, 20)
    );
  }, [q, allLocalities]);

  // Close dropdowns on outside click.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (locBoxRef.current && !locBoxRef.current.contains(e.target as Node)) setLocOpen(false);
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
    setLocOpen(false);
  }
  function removeLoc(slug: string) {
    setLocs((cur) => cur.filter((x) => x.slug !== slug));
  }

  function search() {
    const params = new URLSearchParams();
    if (trades.length) params.set("meserii", trades.join(","));
    if (locs.length) params.set("localitati", locs.map((l) => l.slug).join(","));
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
                onChange={(e) => { setQ(e.target.value); setLocOpen(true); }}
                onFocus={() => setLocOpen(true)}
                placeholder={locs.length ? `${locs.length} alese — adaugă…` : "Caută o localitate…"}
                className="w-full bg-transparent text-sm text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none"
              />
            </span>
            {loading && <Loader2 className="h-4 w-4 text-gray-400 animate-spin flex-shrink-0" />}
          </div>
          {locOpen && q.trim().length >= 2 && (
            <div className="absolute z-30 mt-2 w-72 max-w-[90vw] max-h-64 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl p-1">
              {results.length > 0 ? (
                results.map((l) => (
                  <button
                    key={l.slug}
                    type="button"
                    onClick={() => addLoc(l)}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
                  >
                    <span className="text-gray-800 dark:text-gray-100">{l.name}</span>
                    <span className="text-gray-400 ml-1.5 text-xs">{l.county}</span>
                  </button>
                ))
              ) : (
                <div className="px-3 py-2.5 text-sm text-gray-400 dark:text-gray-500">
                  {loading ? "Se încarcă localitățile…" : "Nicio localitate din director nu corespunde."}
                </div>
              )}
            </div>
          )}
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
