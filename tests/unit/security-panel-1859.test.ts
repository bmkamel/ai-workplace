import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(p, "utf8");
describe("panel 18:59 marketplace self-purchase", () => {
  it("client never inserts purchases; acquisition is server RPC only", () => {
    const ui = read("src/routes/_authenticated/marketplace.tsx");
    expect(ui).not.toContain('from("marketplace_purchases").insert');
    expect(ui).toContain("acquireMarketplaceListing");
    expect(ui).not.toContain('.select("*")');
  });
  it("0030 revokes client purchase writes and guards owner/price", () => {
    const sql = read("db/proposed/0030_panel_1859.sql");
    expect(sql).toContain("revoke all on public.marketplace_purchases from anon, authenticated");
    expect(sql).toContain("cannot purchase your own listing");
    expect(sql).toContain("Paid marketplace purchases are not enabled yet");
    expect(sql).not.toContain("grant select (id, owner_id, kind, title, description, price_credits, payload");
  });
});
