"use client";

import { useState, useRef, useEffect } from "react";
import { MapPin, Loader2, ChevronDown, X } from "lucide-react";

interface LocOpt { slug: string; name: string; county: string; }

/**
 * Locality selector — the user can only SEARCH and PICK from our localities list
 * (no free text). On select, reports { city, county }.
 */
export function LocalityPicker({
  value,
  onChange,
  label = "Localitate",
}: {
  value: { city: string; county: string } | null;
  onChange: (loc: { city: string; county: string } | null) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<LocOpt[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const display = value
    ? value.county && value.county !== value.city
      ? `${value.city}, ${value.county}`
      : value.city
    : "";

  return (
    <div className="flex flex-col gap-1.5" ref={ref}>
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      <div className="relative">
        {open ? (
          <div className="flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-blue-400 bg-white dark:bg-gray-800">
            <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Caută localitatea…"
              className="flex-1 bg-transparent text-sm focus:outline-none text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            />
            {loading && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => { setOpen(true); setQ(""); }}
            className="w-full flex items-center justify-between gap-2 min-h-[44px] px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-left"
          >
            <span className="flex items-center gap-2 min-w-0">
              <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <span className={`truncate ${display ? "text-gray-900 dark:text-gray-100" : "text-gray-400"}`}>
                {display || "Alege localitatea…"}
              </span>
            </span>
            {value ? (
              <X
                className="h-4 w-4 text-gray-400 flex-shrink-0 hover:text-gray-600"
                onClick={(e) => { e.stopPropagation(); onChange(null); }}
              />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
            )}
          </button>
        )}

        {open && results.length > 0 && (
          <div className="absolute z-30 mt-1 w-full max-h-64 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl p-1">
            {results.map((l) => (
              <button
                key={l.slug}
                type="button"
                onClick={() => {
                  onChange({ city: l.name, county: l.county });
                  setOpen(false);
                  setQ("");
                  setResults([]);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
              >
                <span className="text-gray-800 dark:text-gray-100">{l.name}</span>
                <span className="text-gray-400 ml-1.5 text-xs">{l.county}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
