import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder, handler: (fn: unknown) => fn };
  return builder;
} }));
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: () => null, getRequest: () => new Request("http://localhost:8080/admin/paypal") }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
const manage = vi.hoisted(() => vi.fn());
const sharedConfig = vi.hoisted(() => vi.fn());
vi.mock("@/lib/paypal.server", () => ({ managePaypalConsent: manage, paypalConfig: sharedConfig, paypalCredentialsAvailable: () => false }));
import { getPaypalAdmin, savePaypalPrices, syncPaypal, enablePaypal, reconcileMyPaypal } from "@/lib/paypal.functions";

const user = "39d0100a-8684-47bb-b7b0-1025d41c03d8";
const other = "11111111-2222-4333-8444-555555555555";
const rpc = vi.fn();
const eq = vi.fn();
const single = vi.fn();
const query = { eq, single };
const context = { userId: user, supabase: { rpc, from: () => ({ select: () => query }) } };
const invoke = (fn: unknown, data?: unknown) => (fn as (args: { context: typeof context; data: unknown }) => Promise<unknown>)({ context, data });

beforeEach(() => { vi.clearAllMocks(); eq.mockReturnValue(query); });

describe("PayPal server authorization", () => {
  it.each([getPaypalAdmin, savePaypalPrices, syncPaypal, enablePaypal])("rejects a signed-in non-admin before admin operations", async (fn) => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(invoke(fn, { enabled: true })).rejects.toThrow("Admin required");
    expect(rpc).toHaveBeenCalledExactlyOnceWith("am_i_admin");
  });
  it("fails closed when the admin role lookup errors", async () => {
    rpc.mockResolvedValue({ data: true, error: { message: "unavailable" } });
    await expect(invoke(savePaypalPrices)).rejects.toThrow("Admin required");
  });
  it("saves exactly the Live monthly, annual and currency values approved by an admin", async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null }).mockResolvedValueOnce({ error: null });
    expect(await invoke(savePaypalPrices, { monthCents: 1999, yearCents: 18000, currency: "EUR", environment: "live" })).toEqual({ ok: true });
    expect(rpc).toHaveBeenLastCalledWith("paypal_save_prices", { p_month: 1999, p_year: 18000, p_currency: "EUR", p_environment: "live" });
  });
  it("saves Sandbox draft values without calling the shared price RPC", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await invoke(savePaypalPrices, { monthCents: 1999, yearCents: 18000, currency: "EUR", environment: "sandbox" })).toEqual({ ok: true });
    expect(rpc).toHaveBeenCalledExactlyOnceWith("am_i_admin");
    expect(single).not.toHaveBeenCalled();
  });
  it("reads back the Sandbox draft without reading Live prices or settings", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    await invoke(savePaypalPrices, { monthCents: 2500, yearCents: 22000, currency: "GBP", environment: "sandbox" });
    rpc.mockClear();
    const result = await invoke(getPaypalAdmin, { environment: "sandbox" });
    expect(result).toEqual({ settings: null, plan: { price_month_cents: 2500, price_year_cents: 22000, currency: "GBP" }, hasCredentials: false, reason: "not_synced", storage: "development_draft" });
    expect(sharedConfig).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledExactlyOnceWith("am_i_admin");
    expect(single).not.toHaveBeenCalled();
  });
  it.each([syncPaypal, enablePaypal])("rejects Sandbox sync/enable before loading shared settings or contacting PayPal", async (fn) => {
    rpc.mockResolvedValue({ data: true, error: null });
    await expect(invoke(fn, { environment: "sandbox", enabled: true })).rejects.toThrow("blocked");
    expect(rpc).toHaveBeenCalledExactlyOnceWith("am_i_admin");
    expect(single).not.toHaveBeenCalled();
  });
  it("scopes consent lookup to the authenticated owner and rejects missing rows", async () => {
    single.mockResolvedValue({ data: null, error: null });
    await expect(invoke(reconcileMyPaypal, { consentId: other, cancel: true })).rejects.toThrow("Subscription not owned");
    expect(eq).toHaveBeenCalledWith("id", other);
    expect(eq).toHaveBeenCalledWith("user_id", user);
    expect(manage).not.toHaveBeenCalled();
  });
});