import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { jobRequestSchema, renderLeadEmail } from "@/lib/job-request";
import { locationSlug } from "@/lib/trades";
import { computeEntitlement, mobilePremium, type MobileProfile } from "@/lib/entitlement";
import { sendBulk } from "@/lib/email";

// Service-role client — bypasses RLS to store the request and read recipients.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Safety cap so a single request can never fan out to a huge recipient list
// (and stay well within Zoho's free-plan daily sending limit).
const MAX_RECIPIENTS = 100;

interface Candidate {
  user_id: string;
  city: string | null;
  county: string | null;
}

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Date invalide" }, { status: 400 });
  }

  const parsed = jobRequestSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? "Date invalide";
    return NextResponse.json({ error: first }, { status: 400 });
  }
  const data = parsed.data;

  // Honeypot tripped → pretend success, send nothing.
  if (data.company) {
    return NextResponse.json({ ok: true, matchedCount: 0, redirectUrl: "/cauta" });
  }

  const locSlug = locationSlug(data.county, data.city);
  if (!locSlug) {
    return NextResponse.json({ error: "Localitate invalidă" }, { status: 400 });
  }

  // 1) Candidate professionals: primary trade OR secondary trades overlap.
  const orFilter = `trade.in.(${data.trades.join(",")}),trades.ov.{${data.trades.join(",")}}`;
  const { data: candData } = await supabaseAdmin
    .from("web_profiles")
    .select("user_id, city, county")
    .or(orFilter)
    .limit(2000);

  const candidates = (candData ?? []) as Candidate[];

  // 2) Keep only those in the requested locality (same slug logic as the directory).
  const inArea = candidates.filter((c) => locationSlug(c.county, c.city) === locSlug);
  const areaIds = [...new Set(inArea.map((c) => c.user_id).filter(Boolean))];

  // 3) Premium-only: leads are a Premium benefit. Compute the unified entitlement.
  let premiumIds: string[] = [];
  if (areaIds.length) {
    const [{ data: metas }, { data: mobs }] = await Promise.all([
      supabaseAdmin
        .from("user_meta")
        .select("user_id, is_pro, is_lifetime_tester, trial_ends_at")
        .in("user_id", areaIds),
      supabaseAdmin
        .from("profiles")
        .select("id, is_premium, subscription_type, trial_start_date")
        .in("id", areaIds),
    ]);

    const metaById = new Map((metas ?? []).map((m: { user_id: string }) => [m.user_id, m as Record<string, unknown>]));
    const mobById = new Map((mobs ?? []).map((m: { id: string }) => [m.id, m as Record<string, unknown>]));

    premiumIds = areaIds.filter((id) => {
      const meta = metaById.get(id);
      const ent = computeEntitlement({
        webIsPro: meta?.is_pro as boolean | undefined,
        appIsPremium: mobilePremium(mobById.get(id) as MobileProfile | undefined),
        isLifetimeTester: meta?.is_lifetime_tester as boolean | undefined,
        trialEndsAt: meta?.trial_ends_at as string | undefined,
      });
      return ent.isPremium;
    });
  }

  // 4) Resolve recipients' delivery emails (notification_email or account email).
  let emails: string[] = [];
  if (premiumIds.length) {
    const { data: rows } = await supabaseAdmin.rpc("web_pro_emails", {
      p_ids: premiumIds.slice(0, MAX_RECIPIENTS),
    });
    emails = ((rows ?? []) as { email: string | null }[])
      .map((r) => r.email)
      .filter((e): e is string => Boolean(e));
  }

  // 5) Send the lead to each professional (one email each).
  const { subject, html } = renderLeadEmail(data);
  const sent = emails.length
    ? await sendBulk(emails, (to) => ({ to, subject, html, replyTo: data.email }))
    : 0;

  // 6) Persist the request (best-effort; never blocks the client response).
  await supabaseAdmin.from("job_requests").insert({
    city: data.city,
    county: data.county,
    location_slug: locSlug,
    property_type: data.propertyType,
    trades: data.trades,
    size_band: data.sizeBand,
    title: data.title || null,
    description: data.description || null,
    budget: data.budget || null,
    urgency: data.urgency || null,
    email: data.email,
    phone: data.phone,
    consent: data.consent,
    matched_count: sent,
  });

  // 7) Results page filtered by the same trades + locality.
  const redirectUrl = `/cauta?meserii=${encodeURIComponent(data.trades.join(","))}&localitati=${encodeURIComponent(locSlug)}`;

  return NextResponse.json({ ok: true, matchedCount: sent, redirectUrl });
}
