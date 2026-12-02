/**
 * AI User Memory — persistent key-value memory for AI context per user.
 * Stores user preferences, conversation context, and learned patterns.
 */

export type MemoryEntry = {
  id: string;
  key: string;
  value: unknown;
  category: string;
  created_at: string;
  updated_at: string;
};

type LooseClient = {
  from: (table: string) => {
    select: (cols: string) => {
      eq: (col: string, val: string) => {
        eq: (col2: string, val2: string) => PromiseLike<{ data: unknown[]; error: unknown }>;
        order: (col2: string, opts: { ascending: boolean }) => PromiseLike<{ data: unknown[]; error: unknown }>;
        single: () => PromiseLike<{ data: unknown; error: unknown }>;
      };
    };
    upsert: (row: Record<string, unknown>, opts?: { onConflict: string }) => PromiseLike<{ error: unknown }>;
    delete: () => { eq: (col: string, val: string) => { eq: (col2: string, val2: string) => PromiseLike<{ error: unknown }> } };
  };
};

export async function remember(
  supabase: LooseClient,
  userId: string,
  key: string,
  value: unknown,
  category: string = "general",
): Promise<void> {
  const { error } = await supabase.from("ai_user_memory").upsert(
    { user_id: userId, key, value, category, updated_at: new Date().toISOString() },
    { onConflict: "user_id,key" },
  );
  if (error) throw new Error(`Failed to store memory: ${(error as { message: string }).message}`);
}

export async function recall(
  supabase: LooseClient,
  userId: string,
  key: string,
): Promise<MemoryEntry | null> {
  const { data, error } = await supabase
    .from("ai_user_memory")
    .select("id, key, value, category, created_at, updated_at")
    .eq("user_id", userId)
    .eq("key", key)
    .single();
  if (error) return null;
  return data as MemoryEntry;
}

export async function recallByCategory(
  supabase: LooseClient,
  userId: string,
  category: string,
): Promise<MemoryEntry[]> {
  const { data, error } = await supabase
    .from("ai_user_memory")
    .select("id, key, value, category, created_at, updated_at")
    .eq("user_id", userId)
    .eq("category", category)
    .order("updated_at", { ascending: false });
  if (error) return [];
  return (data ?? []) as MemoryEntry[];
}

export async function forget(
  supabase: LooseClient,
  userId: string,
  key: string,
): Promise<void> {
  const { error } = await supabase
    .from("ai_user_memory")
    .delete()
    .eq("user_id", userId)
    .eq("key", key);
  if (error) throw new Error(`Failed to delete memory: ${(error as { message: string }).message}`);
}
