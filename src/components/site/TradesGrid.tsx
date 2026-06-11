import Link from "next/link";
import { INDEX_TRADES, type Trade } from "@/lib/trades";
import {
  Zap, Droplets, Flame, Hammer, Layers, Paintbrush, Grid3x3, Wind, Snowflake,
  DoorOpen, Square, Sofa, Home, Trees, Car, Disc, KeyRound, Mountain, Sparkles,
  Shirt, Ruler, Building2, Wrench, type LucideIcon,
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

export function TradesGrid() {
  return (
    <section className="py-20 px-4 bg-white dark:bg-gray-950">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Alege meseria de care ai nevoie
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Peste 30 de meserii, specialiști verificați în toată țara.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {INDEX_TRADES.map((t: Trade) => {
            const Icon = ICONS[t.slug] ?? Wrench;
            return (
              <Link
                key={t.slug}
                href={`/meseriasi/${t.slug}`}
                className="group relative flex flex-col items-center text-center gap-3 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/40 dark:to-blue-800/20 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">
                  {t.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
