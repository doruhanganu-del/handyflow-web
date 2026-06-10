import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Activates the 30-day free trial. Pure DB flag — no billing provider involved.
export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: meta } = await supabase
    .from("user_meta")
    .select("trial_started_at, is_pro")
    .eq("user_id", user.id)
    .single();

  if (meta?.trial_started_at) {
    return NextResponse.json({ error: "Trial already used" }, { status: 400 });
  }

  if (meta?.is_pro) {
    return NextResponse.json({ error: "Already PRO" }, { status: 400 });
  }

  const trialStart = new Date();
  const trialEnd = new Date();
  trialEnd.setDate(trialEnd.getDate() + 30);

  const { error } = await supabase
    .from("user_meta")
    .update({
      trial_started_at: trialStart.toISOString(),
      trial_ends_at: trialEnd.toISOString(),
    })
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: "DB error" }, { status: 500 });

  return NextResponse.json({ success: true });
}
