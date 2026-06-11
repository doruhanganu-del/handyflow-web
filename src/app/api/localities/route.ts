import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Autocomplete search over the localities table, for the homepage filters. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ localities: [] });

  const supabase = await createClient();
  const { data } = await supabase
    .from("localities")
    .select("slug, name, county")
    .ilike("name", `%${q}%`)
    .order("name")
    .limit(20);

  return NextResponse.json({ localities: data ?? [] });
}
