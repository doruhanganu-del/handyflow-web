import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";
import { computeEntitlement, mobilePremium, type MobileProfile } from "@/lib/entitlement";

// Private area — never index the authenticated dashboard.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: meta } = await supabase
    .from("user_meta")
    .select("onboarding_completed, is_pro, is_lifetime_tester, trial_ends_at, quote_count, role")
    .eq("user_id", user.id)
    .single();

  // Clients have no professional dashboard — send them to their messages.
  if (meta?.role && meta.role !== "professional") redirect("/mesaje");

  if (meta && !meta.onboarding_completed) redirect("/onboarding");

  const [{ data: profile }, { data: mobileProfile }] = await Promise.all([
    supabase
      .from("web_profiles")
      .select("display_name, avatar_url, trade")
      .eq("user_id", user.id)
      .single(),
    supabase
      .from("profiles")
      .select("is_premium, subscription_type, trial_start_date")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  // Unified membership: mobile (pro/trial/testing) OR web unlocks everywhere.
  const entitlement = computeEntitlement({
    webIsPro: meta?.is_pro,
    appIsPremium: mobilePremium(mobileProfile as MobileProfile | null),
    isLifetimeTester: meta?.is_lifetime_tester,
    trialEndsAt: meta?.trial_ends_at,
  });

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950">
      <DashboardNav
        displayName={profile?.display_name ?? "Utilizator"}
        avatarUrl={profile?.avatar_url}
        isPro={entitlement.isPremium}
      />
      <main className="flex-1 min-w-0 overflow-auto">
        <DashboardTopbar />
        {children}
      </main>
    </div>
  );
}
