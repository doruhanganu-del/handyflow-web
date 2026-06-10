import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getEntitlement } from "@/lib/entitlement";
import { ReviewsManager } from "@/components/dashboard/ReviewsManager";
import { Card } from "@/components/ui/Card";
import { Lock, Star } from "lucide-react";

export default async function ReviewsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const entitlement = await getEntitlement(user.id);

  // Count reviews to motivate non-premium users to upgrade.
  const { data: reviews, count } = await supabase
    .from("reviews")
    .select("id, author_name, rating, comment, status, created_at", { count: "exact" })
    .eq("professional_user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Recenzii</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
        Aprobă sau refuză recenziile primite înainte să fie publicate pe profilul tău.
      </p>

      {entitlement.isPremium ? (
        <ReviewsManager initialReviews={reviews ?? []} />
      ) : (
        <Card className="text-center py-12">
          <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-4">
            <Lock className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-2">
            Moderarea recenziilor este o funcție Premium
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
            {count
              ? `Ai ${count} recenzie(i) primită(e). Treci la Premium ca să decizi care se publică pe profilul tău public.`
              : "Cu Premium, tu decizi care recenzii se publică pe profilul tău public."}
          </p>
          <Link
            href="/dashboard/billing"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
          >
            <Star className="h-4 w-4" /> Treci la Premium
          </Link>
        </Card>
      )}
    </div>
  );
}
