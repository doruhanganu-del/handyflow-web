import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getEntitlement } from "@/lib/entitlement";
import { PhotoManager } from "@/components/dashboard/PhotoManager";

const MAX_FREE_PHOTOS = 3;
const MAX_PREMIUM_PHOTOS = 10;

export default async function PhotosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const [{ data: photos }, entitlement] = await Promise.all([
    supabase
      .from("work_photos")
      .select("id, image_url, caption, sort_order")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: true }),
    getEntitlement(user.id),
  ]);

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Portofoliu</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
        Fotografii de la lucrările tale, afișate pe profilul public.
      </p>
      <PhotoManager
        userId={user.id}
        initialPhotos={photos ?? []}
        isPremium={entitlement.isPremium}
        limit={entitlement.isPremium ? MAX_PREMIUM_PHOTOS : MAX_FREE_PHOTOS}
      />
    </div>
  );
}
