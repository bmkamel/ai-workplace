export interface CostComponent {
  name_en: string;
  name_ar: string;
  amount: number;
  type: "fixed" | "variable";
}

export interface CostingResult {
  total_fixed: number;
  total_variable: number;
  total_cost: number;
  unit_cost: number;
  contribution_margin: number;
  break_even_units: number;
  break_even_revenue: number;
}

export function computeJobCosting(components: CostComponent[], units: number, pricePerUnit: number): CostingResult {
  if (units <= 0) throw new Error("Units must be positive");
  if (pricePerUnit <= 0) throw new Error("Price must be positive");
  const totalFixed = components.filter(c => c.type === "fixed").reduce((s, c) => s + c.amount, 0);
  const totalVariable = components.filter(c => c.type === "variable").reduce((s, c) => s + c.amount, 0);
  const totalCost = totalFixed + totalVariable;
  const variablePerUnit = totalVariable / units;
  const cm = pricePerUnit - variablePerUnit;
  const beUnits = cm > 0 ? Math.ceil(totalFixed / cm) : Infinity;
  return {
    total_fixed: round2(totalFixed),
    total_variable: round2(totalVariable),
    total_cost: round2(totalCost),
    unit_cost: round2(totalCost / units),
    contribution_margin: round2(cm),
    break_even_units: beUnits === Infinity ? Infinity : beUnits,
    break_even_revenue: beUnits === Infinity ? Infinity : round2(beUnits * pricePerUnit),
  };
}

export function computeAbsorptionCost(directMaterials: number, directLabor: number, overheadRate: number, units: number) {
  const overhead = round2(directLabor * overheadRate / 100);
  const total = directMaterials + directLabor + overhead;
  return { direct_materials: directMaterials, direct_labor: directLabor, overhead, total_cost: round2(total), unit_cost: round2(total / units) };
}

export function computeVarianceAnalysis(budget: { units: number; price: number; cost: number }, actual: { units: number; price: number; cost: number }) {
  const priceVariance = round2((actual.price - budget.price) * actual.units);
  const volumeVariance = round2((actual.units - budget.units) * budget.price);
  const costVariance = round2(actual.cost - budget.cost);
  return {
    price_variance: priceVariance, price_favorable: priceVariance > 0,
    volume_variance: volumeVariance, volume_favorable: volumeVariance > 0,
    cost_variance: costVariance, cost_favorable: costVariance < 0,
  };
}

function round2(n: number) { return Math.round(n * 100) / 100; }
