import { fromCents, toCents } from "./journal-posting";

export type DepreciationMethod = "straight-line" | "declining-balance";

export interface Asset {
  id: string;
  name_en: string;
  name_ar: string;
  cost: number;
  salvage: number;
  useful_life_years: number;
  method: DepreciationMethod;
  acquisition_date: string;
  account_code: string;
  depreciation_account_code: string;
}

export interface DepreciationScheduleRow {
  year: number;
  opening_nbv: number;
  depreciation: number;
  closing_nbv: number;
}

export function computeDepreciationSchedule(asset: Asset): DepreciationScheduleRow[] {
  const rows: DepreciationScheduleRow[] = [];
  let nbv = asset.cost;
  for (let y = 1; y <= asset.useful_life_years; y++) {
    let dep: number;
    if (asset.method === "straight-line") {
      dep = Math.round(((asset.cost - asset.salvage) / asset.useful_life_years) * 100) / 100;
    } else {
      const rate = 2 / asset.useful_life_years;
      dep = Math.round(nbv * rate * 100) / 100;
    }
    const closing = Math.max(Math.round((nbv - dep) * 100) / 100, asset.salvage);
    dep = Math.round((nbv - closing) * 100) / 100;
    rows.push({ year: y, opening_nbv: nbv, depreciation: dep, closing_nbv: closing });
    nbv = closing;
    if (nbv <= asset.salvage) break;
  }
  return rows;
}

export function computeDisposalGainLoss(asset: Asset, yearsHeld: number, salePrice: number): {
  accumulated_depreciation: number;
  nbv: number;
  gain_loss: number;
  is_gain: boolean;
} {
  const schedule = computeDepreciationSchedule(asset);
  const totalDep = schedule.slice(0, yearsHeld).reduce((s, r) => s + r.depreciation, 0);
  const nbv = Math.round((asset.cost - totalDep) * 100) / 100;
  const gl = Math.round((salePrice - nbv) * 100) / 100;
  return { accumulated_depreciation: totalDep, nbv, gain_loss: Math.abs(gl), is_gain: gl >= 0 };
}

export function buildDepreciationJournalLines(asset: Asset, depAmount: number) {
  return [
    { account_code: "6030", debit: depAmount, credit: 0, description_en: `Depreciation - ${asset.name_en}`, description_ar: `إهلاك - ${asset.name_ar}` },
    { account_code: asset.depreciation_account_code, debit: 0, credit: depAmount, description_en: `Acc. Dep. - ${asset.name_en}`, description_ar: `مجمع إهلاك - ${asset.name_ar}` },
  ];
}
