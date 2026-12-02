export interface Employee {
  id: string;
  name_en: string;
  name_ar: string;
  basic_salary: number;
  housing_allowance: number;
  transport_allowance: number;
  other_allowances: number;
  gosi_rate_employee: number;
  gosi_rate_employer: number;
  start_date: string;
}

export interface PayslipResult {
  gross_salary: number;
  gosi_employee: number;
  gosi_employer: number;
  net_salary: number;
  total_cost: number;
}

export function computePayslip(emp: Employee): PayslipResult {
  const gross = emp.basic_salary + emp.housing_allowance + emp.transport_allowance + emp.other_allowances;
  const gosiBase = emp.basic_salary + emp.housing_allowance;
  const gosiEmp = Math.round(gosiBase * emp.gosi_rate_employee) / 100;
  const gosiEr = Math.round(gosiBase * emp.gosi_rate_employer) / 100;
  return {
    gross_salary: gross,
    gosi_employee: gosiEmp,
    gosi_employer: gosiEr,
    net_salary: Math.round((gross - gosiEmp) * 100) / 100,
    total_cost: Math.round((gross + gosiEr) * 100) / 100,
  };
}

export function computeEndOfService(basicSalary: number, yearsOfService: number): number {
  if (yearsOfService <= 0) return 0;
  const first5 = Math.min(yearsOfService, 5);
  const after5 = Math.max(yearsOfService - 5, 0);
  const benefit = (first5 * basicSalary / 3) + (after5 * basicSalary / 2);
  return Math.round(benefit * 100) / 100;
}

export function buildPayrollJournalLines(payslips: Array<PayslipResult & { name_en: string }>) {
  let totalSalary = 0, totalGosiEmp = 0, totalGosiEr = 0, totalNet = 0;
  for (const p of payslips) {
    totalSalary += p.gross_salary;
    totalGosiEmp += p.gosi_employee;
    totalGosiEr += p.gosi_employer;
    totalNet += p.net_salary;
  }
  return [
    { account_code: "6010", debit: totalSalary, credit: 0, description: "Salaries expense / مصروف الرواتب" },
    { account_code: "6013", debit: totalGosiEr, credit: 0, description: "GOSI employer / تأمينات صاحب العمل" },
    { account_code: "2070", debit: 0, credit: totalNet, description: "Salaries payable / رواتب مستحقة" },
    { account_code: "2071", debit: 0, credit: totalGosiEmp + totalGosiEr, description: "GOSI payable / تأمينات مستحقة" },
  ];
}
