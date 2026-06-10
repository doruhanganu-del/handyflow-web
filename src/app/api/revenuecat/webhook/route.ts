import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { hasActiveEntitlement } from "@/lib/revenuecat";

// Service-role client — bypasses RLS to sync entitlement state.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface RCWebhookBody {
  event?: {
    app_user_id?: string;
    type?: string;
  };
}

export async function POST(request: NextRequest) {
  // Verify the shared Authorization header configured in the RevenueCat dashboard.
  const expected = process.env.REVENUECAT_WEBHOOK_AUTH;
  if (expected && request.headers.get("authorization") !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: RCWebhookBody;
  try {
    body = (await request.json()) as RCWebhookBody;
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const appUserId = body.event?.app_user_id;
  // Only act on real Supabase user ids (RevenueCat may send anonymous ids).
  const isUuid =
    !!appUserId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(appUserId);
  if (!isUuid) {
    // Acknowledge so RevenueCat doesn't retry events we intentionally ignore.
    return NextResponse.json({ received: true });
  }

  // Read the authoritative entitlement rather than trusting the event type.
  const active = await hasActiveEntitlement(appUserId!);

  // Mirror into BOTH platforms (unified membership: site Premium == app PRO).
  await Promise.all([
    supabaseAdmin.from("profiles").upsert(
      {
        id: appUserId,
        is_premium: active,
        subscription_type: active ? "pro" : null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    ),
    supabaseAdmin
      .from("user_meta")
      .update({
        is_pro: active,
        subscription_status: active ? "active" : "canceled",
      })
      .eq("user_id", appUserId),
  ]);

  return NextResponse.json({ received: true });
}
