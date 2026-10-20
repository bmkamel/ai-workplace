import { PricingInputSchema, type PricingInput } from "./paypal";

/** Development drafts only: never backed by the shared billing database. */
export class PaypalSandboxDraftStore {
  private drafts = new Map<string, { prices: PricingInput; expires: number }>();

  constructor(private readonly development: boolean, private readonly now = Date.now) {}

  private check(origin: string) {
    const url = new URL(origin);
    const allowed = url.origin === "http://localhost:8080" || url.origin === "https://id-preview--3156d2e7-b276-4e7c-9a08-a71e3aa9c49b.lovable.app";
    if (!this.development || !allowed) throw new Error("Sandbox settings are development-only / الإعداد التجريبي متاح في التطوير فقط");
    for (const [key, value] of this.drafts) if (value.expires <= this.now()) this.drafts.delete(key);
  }

  read(userId: string, origin: string) {
    this.check(origin);
    const draft = this.drafts.get(userId);
    return draft ? { ...draft.prices } : null;
  }

  save(userId: string, origin: string, input: unknown) {
    this.check(origin);
    const prices = PricingInputSchema.parse(input);
    if (!this.drafts.has(userId) && this.drafts.size >= 100) throw new Error("Sandbox draft capacity reached");
    this.drafts.set(userId, { prices: { ...prices }, expires: this.now() + 60 * 60 * 1000 });
  }
}

export const paypalSandboxDrafts = new PaypalSandboxDraftStore(import.meta.env.DEV);

export function requireLivePaypalSettings(environment: unknown) {
  if (environment !== "live") throw new Error("Sandbox checkout is blocked until isolated storage is available / الدفع التجريبي متوقف حتى توفير تخزين معزول");
}