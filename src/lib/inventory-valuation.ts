// Inventory issue costing (IAS 2): FIFO and weighted average only.
// LIFO is prohibited under IFRS/IAS 2 and is deliberately not offered;
// requesting it throws instead of silently costing with a banned method.

export type InventoryLayer = {
  id: string;
  remaining_qty: number;
  unit_cost: number;
};

export type InventoryMethod = "FIFO" | "AVG";

export type LayerUpdate = { id: string; remaining: number; unitCost: number };

export function planInventoryIssue(
  layers: InventoryLayer[],
  quantity: number,
  method: string,
): { cogs: number; updates: LayerUpdate[] } {
  if (method === "LIFO") {
    throw new Error("LIFO is not permitted under IAS 2 — use FIFO or weighted average");
  }
  if (method !== "FIFO" && method !== "AVG") {
    throw new Error(`Unknown inventory method: ${method}`);
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Issue quantity must be positive");
  }
  const open = layers.filter((l) => Number(l.remaining_qty) > 0);
  const totalQty = open.reduce((s, l) => s + Number(l.remaining_qty), 0);
  if (totalQty < quantity) throw new Error("Insufficient quantity");

  if (method === "AVG") {
    const totalVal = open.reduce(
      (s, l) => s + Number(l.remaining_qty) * Number(l.unit_cost),
      0,
    );
    const avg = totalVal / totalQty;
    // Consume proportionally from every layer and revalue what remains at
    // the weighted-average cost, so remaining value = (totalQty - qty) * avg.
    // (Deducting FIFO-style from the oldest layers while costing at the
    // average would distort the value of the stock left behind.)
    const updates = open.map((l) => ({
      id: l.id,
      remaining: Number(l.remaining_qty) * (1 - quantity / totalQty),
      unitCost: avg,
    }));
    return { cogs: quantity * avg, updates };
  }

  // FIFO: layers arrive oldest-first (ordered by receipt_date by caller).
  let needed = quantity;
  let cogs = 0;
  const updates: LayerUpdate[] = [];
  for (const l of open) {
    if (needed <= 0) break;
    const take = Math.min(needed, Number(l.remaining_qty));
    cogs += take * Number(l.unit_cost);
    updates.push({
      id: l.id,
      remaining: Number(l.remaining_qty) - take,
      unitCost: Number(l.unit_cost),
    });
    needed -= take;
  }
  return { cogs, updates };
}
