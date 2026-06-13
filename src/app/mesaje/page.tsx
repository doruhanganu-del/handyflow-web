import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { MessageCircle, ChevronRight, AlertTriangle } from "lucide-react";
import { DeleteAccountButton } from "@/components/dashboard/DeleteAccountButton";

interface Conversation {
  id: string;
  client_user_id: string;
  professional_user_id: string;
  created_at: string;
}

export default async function MesajePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/mesaje");

  // Professionals manage account deletion from the Dashboard; clients (no dashboard) do it here.
  const { data: meta } = await supabase.from("user_meta").select("role").eq("user_id", user.id).maybeSingle();
  const isClient = (meta as { role?: string } | null)?.role === "client";

  const { data } = await supabase
    .from("conversations")
    .select("id, client_user_id, professional_user_id, created_at")
    .or(`client_user_id.eq.${user.id},professional_user_id.eq.${user.id}`)
    .order("created_at", { ascending: false });

  const conversations = (data ?? []) as Conversation[];
  const otherIds = conversations.map((c) =>
    c.client_user_id === user.id ? c.professional_user_id : c.client_user_id
  );

  const nameById = new Map<string, string>();
  if (otherIds.length > 0) {
    const { data: profs } = await supabase
      .from("web_profiles")
      .select("user_id, display_name")
      .in("user_id", otherIds);
    for (const p of (profs ?? []) as { user_id: string; display_name: string }[]) {
      nameById.set(p.user_id, p.display_name);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Mesaje</h1>

      {conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
          <MessageCircle className="h-10 w-10 mb-3" />
          <p className="text-sm">Nicio conversație încă.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {conversations.map((c) => {
            const otherId = c.client_user_id === user.id ? c.professional_user_id : c.client_user_id;
            const name = nameById.get(otherId) || "Utilizator HandyFlow";
            return (
              <li key={c.id}>
                <Link
                  href={`/mesaje/${c.id}`}
                  className="flex items-center justify-between gap-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white truncate">{name}</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-300 flex-shrink-0" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {isClient && (
        <section className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Șterge contul</h2>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Îți ștergem definitiv contul și toate datele (mesaje, recenzii). Acțiunea este ireversibilă.
          </p>
          <DeleteAccountButton />
        </section>
      )}
    </div>
  );
}
