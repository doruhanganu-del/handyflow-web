import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ChatThread, type ChatMessage } from "@/components/site/ChatThread";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ConversationPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/auth/login?next=/mesaje/${id}`);

  // RLS ensures only participants can read the conversation.
  const { data: conv } = await supabase
    .from("conversations")
    .select("id, client_user_id, professional_user_id")
    .eq("id", id)
    .maybeSingle();
  if (!conv) notFound();

  const otherId = conv.client_user_id === user.id ? conv.professional_user_id : conv.client_user_id;

  const [{ data: otherProfile }, { data: msgs }] = await Promise.all([
    supabase.from("web_profiles").select("display_name").eq("user_id", otherId).maybeSingle(),
    supabase
      .from("messages")
      .select("id, sender_user_id, body, created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true }),
  ]);

  const otherName = (otherProfile as { display_name?: string } | null)?.display_name || "Utilizator HandyFlow";

  return (
    <div>
      <Link href="/mesaje" className="inline-flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 mb-4 min-h-[44px]">
        <ChevronLeft className="h-4 w-4" /> Toate mesajele
      </Link>
      <ChatThread
        conversationId={id}
        currentUserId={user.id}
        otherName={otherName}
        initialMessages={(msgs ?? []) as ChatMessage[]}
      />
    </div>
  );
}
