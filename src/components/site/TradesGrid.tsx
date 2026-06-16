import Link from "next/link";
import { INDEX_TRADES, type Trade } from "@/lib/trades";
import { getTradeCounts } from "@/lib/listings";
import {
  Zap, Droplets, Flame, Hammer, Layers, Paintbrush, Grid3x3, Wind, Snowflake,
  DoorOpen, Square, Sofa, Home, Trees, Car, Disc, KeyRound, Mountain, Sparkles,
  Shirt, Ruler, Building2, Wrench, ArrowRight, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "electrician": Zap,
  "instalator-sanitar": Droplets,
  "instalator-termic": Flame,
  "instalator-gaze": Flame,
  "constructor-zidar": Building2,
  "dulgher-fierar-betonist": Hammer,
  "izolator": Layers,
  "zugrav": Paintbrush,
  "faiantar-mozaicar": Grid3x3,
  "parchetar": Layers,
  "montator-gips-carton": Layers,
  "climatizare-hvac": Wind,
  "frigotehnist": Snowflake,
  "tamplar": Ruler,
  "montator-usi-ferestre": DoorOpen,
  "geamgiu-sticlar": Square,
  "specialist-mobila": Sofa,
  "acoperisuri-tinichigiu": Home,
  "pavator": Grid3x3,
  "peisagist-gradinar": Trees,
  "fantanar-putar": Droplets,
  "mecanic-auto": Car,
  "electrician-auto": Car,
  "tinichigiu-auto": Car,
  "vopsitor-auto": Paintbrush,
  "vulcanizator": Disc,
  "sudor": Flame,
  "lacatus-mecanic": KeyRound,
  "alpinist-utilitar": Mountain,
  "specialist-curatenie": Sparkles,
  "curatator-haine": Shirt,
  "curatator-tapiterii-covoare": Sofa,
};

/** Horizontal carousel of all trades (there are too many for a full grid). */
export async function TradesGrid() {
  const counts = await getTradeCounts();
  return (
    <section className="hf-band py-24 sm:py-28 px-4 bg-white dark:bg-gray-950">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Alege meseria de care ai nevoie
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              Peste 30 de meserii, specialiști verificați în toată țara.
            </p>
          </div>
          <Link
            href="/meseriasi"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 flex-shrink-0"
          >
            Vezi toate <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 [scrollbar-width:thin]">
          {INDEX_TRADES.map((t: Trade) => {
            const Icon = ICONS[t.slug] ?? Wrench;
            const count = counts[t.slug] ?? 0;
            return (
              <Link
                key={t.slug}
                href={`/meseriasi/${t.slug}`}
                className="group snap-start flex-shrink-0 w-44 flex flex-col items-center text-center gap-3 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/40 dark:to-blue-800/20 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">
                  {t.label}
                </span>
                {count > 0 ? (
                  <span className="text-xs font-semibold text-blue-600">
                    {count} {count === 1 ? "meseriaș" : "meseriași"}
                  </span>
                ) : (
                  <span className="text-xs text-gray-400 dark:text-gray-500">Fii primul</span>
                )}
              </Link>
            );
          })}
        </div>

        <Link
          href="/meseriasi"
          className="sm:hidden inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 mt-2"
        >
          Vezi toate meseriile <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
