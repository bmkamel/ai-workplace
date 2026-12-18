/**
 * Future Leaders: who may move a company's simulated money.
 * The company owner can do everything. Invited team members can only run the
 * operations that belong to the role the owner invited them with; any other
 * role (including the legacy "member") cannot change cash, XP or reputation.
 */
export type FlMoneyAction = "sale" | "purchase" | "marketing" | "product";

const ROLE_ACTIONS: Record<string, readonly FlMoneyAction[]> = {
  "ceo": ["sale", "purchase", "marketing", "product"],
  "finance manager": ["sale", "purchase", "marketing", "product"],
  "operations manager": ["sale", "purchase", "product"],
  "sales manager": ["sale", "product"],
  "customer support": ["sale"],
  "procurement manager": ["purchase", "product"],
  "warehouse manager": ["purchase", "product"],
  "marketing manager": ["marketing", "product"],
};

export function flCanDo(action: FlMoneyAction, who: { isOwner: boolean; role: string | null | undefined }): boolean {
  if (who.isOwner) return true;
  const allowed = ROLE_ACTIONS[(who.role ?? "").trim().toLowerCase()];
  return !!allowed && allowed.includes(action);
}

export const FL_FORBIDDEN_MESSAGE =
  "دورك في الفريق لا يسمح بهذا الإجراء — Your team role is not allowed to do this.";

/** Fixed mission rewards; the stored mission row is never trusted for amounts. */
export const FL_MISSION_REWARDS: Record<string, { xp: number; cash: number }> = {
  first_product: { xp: 30, cash: 200 },
  first_sale: { xp: 50, cash: 500 },
  first_purchase: { xp: 40, cash: 300 },
  marketing_campaign: { xp: 60, cash: 400 },
  invite_friend: { xp: 70, cash: 600 },
  reach_15k: { xp: 100, cash: 0 },
};
