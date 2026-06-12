import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site/SiteNav";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";
import { computeEntitlement, mobilePremium, type MobileProfile } from "@/lib/entitlement";

// Private messaging area — not indexable.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function MesajeLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Professionals keep the dashboard sidebar while in Messages so they can keep
  // navigating; clients (who have no dashboard) get the public top nav.
  if (user) {
    const { data: meta } = await supabase
      .from("user_meta")
      .select("is_pro, is_lifetime_tester, trial_ends_at, role")
      .eq("user_id", user.id)
      .single();

    const isProfessional = !!meta && meta.role !== "client";
    if (isProfessional) {
      const [{ data: profile }, { data: mobileProfile }] = await Promise.all([
        supabase.from("web_profiles").select("display_name, avatar_url").eq("user_id", user.id).single(),
        supabase.from("profiles").select("is_premium, subscription_type, trial_start_date").eq("id", user.id).maybeSingle(),
      ]);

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
            <div className="max-w-3xl mx-auto px-4 py-8">{children}</div>
          </main>
        </div>
      );
    }
  }

  // Clients / logged-out: public layout.
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SiteNav />
      <div className="max-w-3xl mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
