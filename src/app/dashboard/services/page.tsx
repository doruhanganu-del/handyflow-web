import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ServicesManager } from "@/components/dashboard/ServicesManager";

export default async function ServicesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: services } = await supabase
    .from("services")
    .select("id, name, description, sort_order")
    .eq("user_id", user.id)
    .order("sort_order", { ascending: true });

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Servicii prestate</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
        Listează serviciile pe care le oferi, afișate pe profilul public.
      </p>
      <ServicesManager userId={user.id} initialServices={services ?? []} />
    </div>
  );
}
