import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getManagementInfo } from "@/lib/revenuecat";

/** Returns the store-aware subscription management/cancel URL for the current user. */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const info = await getManagementInfo(user.id);
    return NextResponse.json(info);
  } catch {
    return NextResponse.json({ error: "Billing not configured" }, { status: 500 });
  }
}
