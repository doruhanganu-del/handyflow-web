import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildPurchaseLink, type Currency } from "@/lib/revenuecat";

const CURRENCIES: Currency[] = ["RON", "EUR", "GBP"];

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let currency: Currency | undefined;
  try {
    const body = (await request.json()) as { currency?: string };
    if (body.currency && CURRENCIES.includes(body.currency as Currency)) {
      currency = body.currency as Currency;
    }
  } catch {
    // no body / invalid JSON — proceed without a currency override
  }

  try {
    const url = buildPurchaseLink(user.id, {
      email: user.email,
      currency,
      redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing/success`,
    });
    return NextResponse.json({ url });
  } catch {
    return NextResponse.json({ error: "Billing not configured" }, { status: 500 });
  }
}
