export const IFRS_STANDARDS = {
  "IFRS 9": { en: "Financial Instruments", ar: "الأدوات المالية", scope: "classification, measurement, impairment, hedge accounting" },
  "IFRS 15": { en: "Revenue from Contracts", ar: "الإيرادات من العقود مع العملاء", scope: "5-step revenue recognition model" },
  "IFRS 16": { en: "Leases", ar: "عقود الإيجار", scope: "right-of-use assets, lease liabilities" },
  "IAS 1": { en: "Presentation of Financial Statements", ar: "عرض القوائم المالية", scope: "structure, content, general features" },
  "IAS 12": { en: "Income Taxes", ar: "ضرائب الدخل", scope: "current and deferred tax" },
  "IAS 16": { en: "Property, Plant and Equipment", ar: "الممتلكات والمنشآت والمعدات", scope: "recognition, measurement, depreciation" },
  "IAS 19": { en: "Employee Benefits", ar: "منافع الموظفين", scope: "short-term, post-employment, termination" },
  "IAS 37": { en: "Provisions", ar: "المخصصات والالتزامات المحتملة", scope: "provisions, contingent liabilities/assets" },
} as const;

export interface IFRS15Contract {
  contract_id: string;
  performance_obligations: Array<{ id: string; standalone_price: number; satisfied: boolean }>;
  transaction_price: number;
}

export function allocateTransactionPrice(contract: IFRS15Contract) {
  const totalStandalone = contract.performance_obligations.reduce((s, po) => s + po.standalone_price, 0);
  if (totalStandalone <= 0) throw new Error("Total standalone prices must be positive");
  return contract.performance_obligations.map(po => ({
    ...po,
    allocated_price: round2((po.standalone_price / totalStandalone) * contract.transaction_price),
    recognized: po.satisfied,
  }));
}

export function computeRecognizedRevenue(contract: IFRS15Contract) {
  const allocated = allocateTransactionPrice(contract);
  return round2(allocated.filter(a => a.recognized).reduce((s, a) => s + a.allocated_price, 0));
}

export interface IFRS16Lease {
  lease_payments: number[];
  discount_rate: number;
}

export function computeLeaseliability(lease: IFRS16Lease) {
  let pv = 0;
  for (let i = 0; i < lease.lease_payments.length; i++) {
    pv += lease.lease_payments[i] / Math.pow(1 + lease.discount_rate / 100, i + 1);
  }
  return { present_value: round2(pv), total_payments: round2(lease.lease_payments.reduce((a, b) => a + b, 0)) };
}

export interface IFRS9Impairment {
  gross_carrying: number;
  probability_of_default: number;
  loss_given_default: number;
}

export function computeExpectedCreditLoss(params: IFRS9Impairment) {
  const ecl = round2(params.gross_carrying * (params.probability_of_default / 100) * (params.loss_given_default / 100));
  return { expected_credit_loss: ecl, net_carrying: round2(params.gross_carrying - ecl) };
}

function round2(n: number) { return Math.round(n * 100) / 100; }
