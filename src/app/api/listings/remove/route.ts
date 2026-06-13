import { NextResponse, type NextRequest } from "next/server";
import { createClient as createAdmin } from "@supabase/supabase-js";

const admin = createAdmin(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

/** Opt-out: a business asks to be removed from the unclaimed listings. We hide it
 *  immediately (it is public open data; the listing is low-stakes). */
export async function POST(request: NextRequest) {
  let id: string | undefined;
  try {
    id = (await request.json())?.id;
  } catch {
    /* ignore */
  }
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const { error } = await admin
    .from("directory_listings")
    .update({ hidden: true, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return NextResponse.json({ error: "Remove failed" }, { status: 500 });

  return NextResponse.json({ success: true });
}
