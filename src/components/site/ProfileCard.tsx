import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { tradeLabel } from "@/lib/trades";
import { MapPin, Phone } from "lucide-react";

export interface DirectoryProfile {
  id: string;
  user_id: string;
  slug: string | null;
  display_name: string;
  trade: string;
  city: string | null;
  county: string | null;
  bio: string | null;
  phone: string | null;
  is_name_public: boolean;
  is_trade_public: boolean;
  is_city_public: boolean;
  is_bio_public: boolean;
  is_phone_public: boolean;
  is_avatar_public: boolean;
}

export function ProfileCard({ p, promoted = false }: { p: DirectoryProfile; promoted?: boolean }) {
  return (
    <Link
      href={`/meseriasi/profil/${p.slug}`}
      className={`bg-white dark:bg-gray-800 rounded-2xl border p-5 hover:shadow-md transition-all flex flex-col gap-3 ${
        promoted
          ? "border-amber-300 dark:border-amber-600 ring-1 ring-amber-200 dark:ring-amber-700/40"
          : "border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold text-xl flex-shrink-0">
          {p.is_avatar_public && p.display_name ? p.display_name.charAt(0).toUpperCase() : "?"}
        </div>
        <div className="min-w-0">
          <div className="font-bold text-gray-900 dark:text-white truncate">
            {p.is_name_public ? p.display_name : "Meșter HandyFlow"}
          </div>
          {promoted && (
            <span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-[10px] font-bold px-2 py-0.5 mt-1 mr-1.5">
              PRO
            </span>
          )}
          {p.is_trade_public && (
            <Badge variant="blue" className="mt-1">
              {tradeLabel(p.trade)}
            </Badge>
          )}
        </div>
      </div>

      {p.is_city_public && p.city && (
        <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
          <MapPin className="h-3.5 w-3.5" /> {p.city}
          {p.county ? `, ${p.county}` : ""}
        </div>
      )}

      {p.is_bio_public && p.bio && (
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{p.bio}</p>
      )}

      <div className="flex gap-2 flex-wrap mt-auto">
        {p.is_phone_public && p.phone && (
          <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-400">
            <Phone className="h-3 w-3" /> {p.phone}
          </span>
        )}
      </div>
    </Link>
  );
}

/** Columns of fields needed by ProfileCard, for Supabase selects. */
export const PROFILE_CARD_COLUMNS =
  "id, user_id, slug, display_name, trade, city, county, bio, phone, avatar_url, " +
  "is_name_public, is_trade_public, is_city_public, is_bio_public, is_phone_public, is_avatar_public";
