import Link from "next/link";
import { MapPin, Phone, Globe, BadgeAlert } from "lucide-react";
import { tradeLabel } from "@/lib/trades";

export interface DirectoryListing {
  id: string;
  name: string;
  trade: string;
  trades: string[] | null;
  city: string | null;
  county: string | null;
  phone: string | null;
  website: string | null;
}

/** Card for an UNCLAIMED listing (e.g. imported from OpenStreetMap). Clearly
 *  labelled as unconfirmed, with a CTA for the owner to claim it. */
export function ListingCard({ l }: { l: DirectoryListing }) {
  const where = [l.city, l.county].filter(Boolean).join(", ");
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 p-5 flex flex-col">
      <h3 className="font-semibold text-gray-900 dark:text-white">{l.name}</h3>
      <span className="text-sm text-blue-600 font-medium mt-0.5">{tradeLabel(l.trade)}</span>
      {where && (
        <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 mt-1">
          <MapPin className="h-4 w-4 flex-shrink-0" /> {where}
        </div>
      )}

      {(l.phone || l.website) && (
        <div className="flex flex-wrap gap-2 mt-3">
          {l.phone && (
            <a
              href={`tel:${l.phone}`}
              className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-400"
            >
              <Phone className="h-4 w-4" /> {l.phone}
            </a>
          )}
          {l.website && (
            <a
              href={l.website}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-400"
            >
              <Globe className="h-4 w-4" /> Site
            </a>
          )}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
          <BadgeAlert className="h-3.5 w-3.5" /> Listare neconfirmată
        </span>
        <Link href="/auth/register?role=professional" className="text-xs font-medium text-blue-600 hover:underline">
          Ești tu? Revendică →
        </Link>
      </div>
    </div>
  );
}
