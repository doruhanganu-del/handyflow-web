import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { OnboardingForm } from "@/components/auth/OnboardingForm";
import { ClientOnboardingForm } from "@/components/auth/ClientOnboardingForm";
import { SignOutLink } from "@/components/auth/SignOutLink";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: meta } = await supabase
    .from("user_meta")
    .select("onboarding_completed, role")
    .eq("user_id", user.id)
    .single();

  const role = meta?.role ?? "professional";

  if (meta?.onboarding_completed) redirect(role === "client" ? "/mesaje" : "/dashboard");

  // Carry the trades chosen at registration (stored in auth metadata) into onboarding.
  const md = (user.user_metadata ?? {}) as { trade?: string; trades?: string[] };
  const initialTrades =
    Array.isArray(md.trades) && md.trades.length > 0
      ? md.trades
      : md.trade
        ? [md.trade]
        : ["electrician"];

  // Prefill the name from any existing profile row (set at registration / sync),
  // so the required name field isn't silently empty when the user reaches submit.
  const { data: prof } = await supabase
    .from("web_profiles")
    .select("display_name")
    .eq("user_id", user.id)
    .maybeSingle();
  const initialName = (prof as { display_name?: string } | null)?.display_name?.trim() ?? "";

  const isClient = role === "client";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <span className="text-2xl font-bold text-blue-600">HandyFlow</span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-4 mb-2">
            {isClient ? "Bun venit! Hai să-ți finalizăm contul." : "Bun venit! Hai să-ți configurăm contul."}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {isClient ? "Durează câteva secunde." : "Durează mai puțin de 2 minute."}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-8">
          {isClient ? (
            <ClientOnboardingForm userId={user.id} initialName={initialName} />
          ) : (
            <OnboardingForm userId={user.id} role={role} initialTrades={initialTrades} initialName={initialName} />
          )}
        </div>
        <div className="text-center mt-6">
          <SignOutLink />
        </div>
      </div>
    </div>
  );
}
