import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";

const admin = createAdmin(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

/** A logged-in professional claims an unclaimed OSM listing. It is hidden from the
 *  public "unclaimed" lists and linked to the user, who then completes their profile. */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let id: string | undefined;
  try {
    id = (await request.json())?.id;
  } catch {
    /* ignore */
  }
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const { data: meta } = await admin.from("user_meta").select("role").eq("user_id", user.id).maybeSingle();
  if ((meta as { role?: string } | null)?.role === "client") {
    return NextResponse.json({ error: "Only professionals can claim" }, { status: 403 });
  }

  const { error } = await admin
    .from("directory_listings")
    .update({ is_claimed: true, claimed_user_id: user.id, hidden: true, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("is_claimed", false);
  if (error) return NextResponse.json({ error: "Claim failed" }, { status: 500 });

  return NextResponse.json({ success: true });
}
