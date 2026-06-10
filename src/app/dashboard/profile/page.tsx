import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("web_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Profil public</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
        Controlează ce informații sunt vizibile în directorul HandyFlow.
      </p>
      <ProfileEditor userId={user.id} profile={profile} />
    </div>
  );
}
