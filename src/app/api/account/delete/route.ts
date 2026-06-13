import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { getManagementInfo } from "@/lib/revenuecat";

const admin = createAdmin(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

/** GDPR: permanently delete the signed-in user's account and all their data. */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const uid = user.id;

  // Block deletion while a PRO subscription is still auto-renewing — the user must
  // cancel first, otherwise they'd keep being billed after the account is gone.
  // Only hit RevenueCat if the user is flagged paid (skips clients / free users).
  const [{ data: m }, { data: p }] = await Promise.all([
    admin.from("user_meta").select("is_pro").eq("user_id", uid).maybeSingle(),
    admin.from("profiles").select("is_premium").eq("id", uid).maybeSingle(),
  ]);
  if ((m as { is_pro?: boolean } | null)?.is_pro || (p as { is_premium?: boolean } | null)?.is_premium) {
    try {
      const info = await getManagementInfo(uid);
      if (info.willRenew) {
        return NextResponse.json(
          { error: "cancel_first", managementUrl: info.managementUrl, store: info.store },
          { status: 409 }
        );
      }
    } catch {
      // RevenueCat unreachable: fail safe — don't delete (avoid orphaned billing).
      return NextResponse.json({ error: "billing_check_failed" }, { status: 503 });
    }
  }

  // Best-effort cleanup across every user-keyed table (children first).
  const both = `client_user_id.eq.${uid},professional_user_id.eq.${uid}`;
  const steps = [
    admin.from("messages").delete().eq("sender_user_id", uid),
    admin.from("reviews").delete().or(both),
    admin.from("hires").delete().or(both),
    admin.from("cloud_project_items").delete().eq("user_id", uid),
    admin.from("cloud_payments").delete().eq("user_id", uid),
    admin.from("cloud_clients").delete().eq("user_id", uid),
    admin.from("cloud_pricebook").delete().eq("user_id", uid),
    admin.from("services").delete().eq("user_id", uid),
    admin.from("work_photos").delete().eq("user_id", uid),
    admin.from("certifications").delete().eq("user_id", uid),
    // Revert any OSM listing they had claimed back to unclaimed.
    admin.from("directory_listings").update({ is_claimed: false, claimed_user_id: null }).eq("claimed_user_id", uid),
  ];
  await Promise.allSettled(steps);
  // Conversations after their messages; cloud_projects after their items.
  await Promise.allSettled([
    admin.from("conversations").delete().or(both),
    admin.from("cloud_projects").delete().eq("user_id", uid),
  ]);
  // Identity/profile tables.
  await Promise.allSettled([
    admin.from("web_profiles").delete().eq("user_id", uid),
    admin.from("user_meta").delete().eq("user_id", uid),
    admin.from("profiles").delete().eq("id", uid),
  ]);

  // Finally remove the auth identity (email/login). This must succeed.
  const { error } = await admin.auth.admin.deleteUser(uid);
  if (error) return NextResponse.json({ error: "Delete failed" }, { status: 500 });

  return NextResponse.json({ success: true });
}
