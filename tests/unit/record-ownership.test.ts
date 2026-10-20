import { it, expect, vi } from "vitest";
import { requireOwnedAccounts, requireOwnedConversation } from "../../src/lib/record-ownership";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../src/integrations/supabase/types";
function client(data: unknown) {
  const chain = { select: vi.fn(), eq: vi.fn(), in: vi.fn(), maybeSingle: vi.fn() };
  chain.select.mockReturnValue(chain); chain.eq.mockReturnValue(chain);
  chain.in.mockResolvedValue({ data, error: null }); chain.maybeSingle.mockResolvedValue({ data, error: null });
  return { db: { from: () => chain } as unknown as SupabaseClient<Database>, chain };
}
it("rejects a conversation missing from the caller's owned records", async () => {
  const { db, chain } = client(null);
  await expect(requireOwnedConversation(db, "owner", "other-conversation")).rejects.toThrow("Conversation not found");
  expect(chain.eq).toHaveBeenCalledWith("user_id", "owner");
});
it("rejects accounts not returned by the user-owned query", async () => {
  const { db, chain } = client([{ id: "mine" }]);
  await expect(requireOwnedAccounts(db, "owner", ["mine", "foreign"])).rejects.toThrow();
  expect(chain.eq).toHaveBeenCalledWith("user_id", "owner");
});
it("allows repeated lines referencing the same owned account", async () => {
  const { db } = client([{ id: "mine" }]);
  await expect(requireOwnedAccounts(db, "owner", ["mine", "mine"])).resolves.toBeUndefined();
});