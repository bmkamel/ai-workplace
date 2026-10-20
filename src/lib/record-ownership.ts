import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Always check the parent before reading/writing children, including test-mode clients. */
export async function requireOwnedConversation(client: SupabaseClient<Database>, userId: string, conversationId: string) {
  const { data, error } = await client.from("assistant_conversations")
    .select("id,title,agent_id,created_at,updated_at")
    .eq("id", conversationId).eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Conversation not found");
  return data;
}

export async function requireOwnedAccounts(client: SupabaseClient<Database>, userId: string, ids: string[]) {
  const uniqueIds = [...new Set(ids)];
  const { data, error } = await client.from("erp_accounts").select("id")
    .eq("user_id", userId).in("id", uniqueIds);
  if (error) throw new Error(error.message);
  if (data?.length !== uniqueIds.length) throw new Error("Account not found or not owned by you");
}