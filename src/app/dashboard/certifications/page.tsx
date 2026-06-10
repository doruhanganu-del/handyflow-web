import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { CertificationsManager } from "@/components/dashboard/CertificationsManager";

export default async function CertificationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: certs } = await supabase
    .from("certifications")
    .select("id, title, issuer, file_url, issued_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Certificări</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
        Certificările și autorizațiile tale, afișate pe profilul public pentru încredere.
      </p>
      <CertificationsManager userId={user.id} initialCerts={certs ?? []} />
    </div>
  );
}
