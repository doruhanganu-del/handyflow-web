import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { getEntitlement } from "@/lib/entitlement";
import { SubscriptionBanner } from "@/components/dashboard/SubscriptionBanner";
import { DeleteAccountButton } from "@/components/dashboard/DeleteAccountButton";
import Link from "next/link";
import {
  User, Images, Briefcase, Award, MessageSquareQuote,
  ExternalLink, ArrowRight, Smartphone, AlertTriangle,
} from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const [{ data: profile }, entitlement, photos, services, certs, pendingReviews] = await Promise.all([
    supabase.from("web_profiles").select("display_name, slug").eq("user_id", user.id).single(),
    getEntitlement(user.id),
    supabase.from("work_photos").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("services").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("certifications").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("reviews").select("id", { count: "exact", head: true }).eq("professional_user_id", user.id).eq("status", "pending"),
  ]);

  const publicUrl = profile?.slug ? `/meseriasi/profil/${profile.slug}` : null;

  const sections = [
    { href: "/dashboard/profile", label: "Profil public", icon: User, hint: "Datele și vizibilitatea" },
    { href: "/dashboard/photos", label: "Portofoliu", icon: Images, hint: `${photos.count ?? 0} fotografii` },
    { href: "/dashboard/services", label: "Servicii", icon: Briefcase, hint: `${services.count ?? 0} servicii` },
    { href: "/dashboard/certifications", label: "Certificări", icon: Award, hint: `${certs.count ?? 0} certificări` },
    {
      href: "/dashboard/reviews",
      label: "Recenzii",
      icon: MessageSquareQuote,
      hint: pendingReviews.count ? `${pendingReviews.count} de moderat` : "Recenzii primite",
    },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Bun venit, {profile?.display_name || "meșter"}!
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Gestionează-ți prezența publică în directorul HandyFlow.
          </p>
        </div>
        {publicUrl && (
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 border-2 border-gray-200 dark:border-gray-600 hover:border-blue-400 text-gray-700 dark:text-gray-300 text-sm font-semibold rounded-xl transition-colors"
          >
            <ExternalLink className="h-4 w-4" /> Vezi profilul public
          </a>
        )}
      </div>

      {/* Membership status */}
      <div>
        <SubscriptionBanner />
        {!entitlement.isPremium && (
          <Card className="border-yellow-200 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-900/20">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="font-semibold text-yellow-800 dark:text-yellow-200">Treci la Premium</p>
                <p className="text-sm text-yellow-600 dark:text-yellow-300 mt-1">
                  Apari în <strong>topul</strong> listei, fotografii nelimitate, moderarea recenziilor, certificări și
                  acces în aplicația mobilă.
                </p>
              </div>
              <Link
                href="/dashboard/billing"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-semibold rounded-xl transition-colors"
              >
                Activează Premium <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        )}
      </div>

      {/* Profile sections */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map(({ href, label, icon: Icon, hint }) => (
          <Link
            key={href}
            href={href}
            className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                <Icon className="h-5 w-5" />
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">{label}</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{hint}</p>
          </Link>
        ))}
      </div>

      {/* Mobile app pointer */}
      <Card>
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
            <Smartphone className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white mb-1">Oferte și clienți</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Gestionarea clienților, a ofertelor și a prețarului se face în aplicația mobilă HandyFlow.
              Abonamentul tău (Premium pe site = PRO în aplicație) este același pe ambele.
            </p>
          </div>
        </div>
      </Card>

      {/* Danger zone */}
      <Card className="border-red-200 dark:border-red-800">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-gray-900 dark:text-white mb-1">Șterge contul</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Îți ștergem definitiv contul și toate datele (profil, mesaje, recenzii). Anulează-ți întâi abonamentul
              activ. Acțiunea este ireversibilă.
            </p>
            <DeleteAccountButton />
          </div>
        </div>
      </Card>
    </div>
  );
}
