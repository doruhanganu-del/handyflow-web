import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { tradeLabel } from "@/lib/trades";
import { ListingActions } from "@/components/site/ListingActions";

export interface DirectoryListing {
  id: string;
  slug: string;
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
  // Keep only the first number so the tel: link dials directly.
  const phone = l.phone ? l.phone.split(/[;,/]/)[0].trim() : null;
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 p-5 flex flex-col">
      <Link href={`/meseriasi/firma/${l.slug}`} className="font-semibold text-gray-900 dark:text-white hover:text-blue-600">
        {l.name}
      </Link>
      <span className="text-sm text-blue-600 font-medium mt-0.5">{tradeLabel(l.trade)}</span>
      {where && (
        <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 mt-1">
          <MapPin className="h-4 w-4 flex-shrink-0" /> {where}
        </div>
      )}

      {phone && (
        <div className="mt-3">
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-400"
          >
            <Phone className="h-4 w-4" /> {phone}
          </a>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
        <ListingActions id={l.id} />
      </div>
    </div>
  );
}
