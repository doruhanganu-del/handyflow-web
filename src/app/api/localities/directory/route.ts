import { NextResponse } from "next/server";
import { getPopulatedLocalities } from "@/lib/locations";

/**
 * Localities that actually exist in the directory (have professionals or listings).
 * Used by the public search bar so users can only search/pick existing localities.
 */
export async function GET() {
  try {
    const locs = await getPopulatedLocalities();
    return NextResponse.json(
      { localities: locs.map((l) => ({ slug: l.slug, name: l.city, county: l.county })) },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" } }
    );
  } catch {
    return NextResponse.json({ localities: [] });
  }
}
