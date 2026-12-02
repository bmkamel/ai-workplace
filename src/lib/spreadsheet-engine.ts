/**
 * ECS-S06-06: lightweight spreadsheet engine for financial simulations.
 * Supports formulas (SUM, AVERAGE, IF, ROUND, ABS, MIN, MAX), cell references (A1-style),
 * and cross-cell dependency resolution with cycle detection.
 */

export type CellValue = string | number | boolean | null;
export type CellFormula = { formula: string; result: CellValue };
export type Cell = CellValue | CellFormula;
export type Sheet = Record<string, Cell>;

const COL_RE = /^([A-Z]+)(\d+)$/;

export function colToIndex(col: string): number {
  let n = 0;
  for (const ch of col) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
}

export function indexToCol(i: number): string {
  let s = "";
  let n = i + 1;
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export function parseRef(ref: string): { col: string; row: number } | null {
  const m = COL_RE.exec(ref.toUpperCase());
  return m ? { col: m[1], row: Number(m[2]) } : null;
}

export function expandRange(range: string): string[] {
  const [start, end] = range.split(":");
  if (!start || !end) return [range];
  const s = parseRef(start);
  const e = parseRef(end);
  if (!s || !e) return [range];
  const refs: string[] = [];
  const sc = colToIndex(s.col);
  const ec = colToIndex(e.col);
  for (let c = sc; c <= ec; c++) {
    for (let r = s.row; r <= e.row; r++) {
      refs.push(`${String.fromCharCode(65 + c)}${r}`);
    }
  }
  return refs;
}

function resolveCell(sheet: Sheet, ref: string, visited: Set<string>): number {
  const key = ref.toUpperCase();
  if (visited.has(key)) throw new Error(`Circular reference: ${key}`);
  visited.add(key);
  const cell = sheet[key];
  if (cell === null || cell === undefined) return 0;
  if (typeof cell === "number") return cell;
  if (typeof cell === "boolean") return cell ? 1 : 0;
  if (typeof cell === "string") {
    if (cell.startsWith("=")) return evaluateFormula(sheet, cell.slice(1), visited);
    const n = Number(cell);
    return isNaN(n) ? 0 : n;
  }
  if (typeof cell === "object" && "formula" in cell) {
    return evaluateFormula(sheet, cell.formula.replace(/^=/, ""), visited);
  }
  return 0;
}

function collectArgs(sheet: Sheet, argsStr: string, visited: Set<string>): number[] {
  const values: number[] = [];
  for (const part of argsStr.split(",")) {
    const trimmed = part.trim();
    if (trimmed.includes(":")) {
      for (const ref of expandRange(trimmed)) {
        values.push(resolveCell(sheet, ref, new Set(visited)));
      }
    } else if (parseRef(trimmed)) {
      values.push(resolveCell(sheet, trimmed, new Set(visited)));
    } else {
      const n = Number(trimmed);
      values.push(isNaN(n) ? 0 : n);
    }
  }
  return values;
}

export function evaluateFormula(sheet: Sheet, expr: string, visited: Set<string> = new Set()): number {
  const upper = expr.trim().toUpperCase();

  const fnMatch = /^(SUM|AVERAGE|AVG|MIN|MAX|ROUND|ABS|IF|COUNT)\((.+)\)$/s.exec(upper);
  if (fnMatch) {
    const fn = fnMatch[1];
    const inner = fnMatch[2];

    if (fn === "IF") {
      const parts = splitTopLevel(inner);
      if (parts.length < 3) return 0;
      const cond = evaluateFormula(sheet, parts[0], new Set(visited));
      return cond ? evaluateFormula(sheet, parts[1], new Set(visited)) : evaluateFormula(sheet, parts[2], new Set(visited));
    }
    if (fn === "ROUND") {
      const parts = splitTopLevel(inner);
      const val = evaluateFormula(sheet, parts[0], new Set(visited));
      const digits = parts[1] ? evaluateFormula(sheet, parts[1], new Set(visited)) : 0;
      const factor = Math.pow(10, digits);
      return Math.round(val * factor) / factor;
    }
    if (fn === "ABS") {
      return Math.abs(evaluateFormula(sheet, inner, new Set(visited)));
    }

    const args = collectArgs(sheet, inner, visited);
    switch (fn) {
      case "SUM": return args.reduce((a, b) => a + b, 0);
      case "AVERAGE":
      case "AVG": return args.length ? args.reduce((a, b) => a + b, 0) / args.length : 0;
      case "MIN": return args.length ? Math.min(...args) : 0;
      case "MAX": return args.length ? Math.max(...args) : 0;
      case "COUNT": return args.length;
      default: return 0;
    }
  }

  if (parseRef(upper)) return resolveCell(sheet, upper, visited);

  const n = Number(upper);
  if (!isNaN(n)) return n;

  const addParts = splitByOps(upper, ["+", "-"]);
  if (addParts.length > 1) {
    let result = evaluateFormula(sheet, addParts[0].value, new Set(visited));
    for (let i = 1; i < addParts.length; i++) {
      const v = evaluateFormula(sheet, addParts[i].value, new Set(visited));
      result = addParts[i].op === "+" ? result + v : result - v;
    }
    return result;
  }

  const mulParts = splitByOps(upper, ["*", "/"]);
  if (mulParts.length > 1) {
    let result = evaluateFormula(sheet, mulParts[0].value, new Set(visited));
    for (let i = 1; i < mulParts.length; i++) {
      const v = evaluateFormula(sheet, mulParts[i].value, new Set(visited));
      result = mulParts[i].op === "*" ? result * v : (v !== 0 ? result / v : 0);
    }
    return result;
  }

  return 0;
}

function splitTopLevel(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function splitByOps(s: string, ops: string[]): { op: string; value: string }[] {
  const parts: { op: string; value: string }[] = [];
  let depth = 0;
  let current = "";
  let lastOp = "+";
  for (const ch of s) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (depth === 0 && ops.includes(ch)) {
      if (current.trim()) parts.push({ op: lastOp, value: current.trim() });
      lastOp = ch;
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push({ op: lastOp, value: current.trim() });
  return parts;
}

export function recalculate(sheet: Sheet): Record<string, CellValue> {
  const results: Record<string, CellValue> = {};
  for (const [key, cell] of Object.entries(sheet)) {
    if (cell === null || cell === undefined) {
      results[key] = null;
    } else if (typeof cell === "string" && cell.startsWith("=")) {
      try {
        results[key] = evaluateFormula(sheet, cell.slice(1));
      } catch {
        results[key] = "#ERROR";
      }
    } else if (typeof cell === "object" && cell !== null && "formula" in cell) {
      try {
        results[key] = evaluateFormula(sheet, cell.formula.replace(/^=/, ""));
      } catch {
        results[key] = "#ERROR";
      }
    } else {
      results[key] = cell as CellValue;
    }
  }
  return results;
}

export function createTrialBalanceSheet(accounts: { code: string; name: string; debit: number; credit: number }[]): Sheet {
  const sheet: Sheet = {};
  sheet["A1"] = "Code";
  sheet["B1"] = "Account";
  sheet["C1"] = "Debit";
  sheet["D1"] = "Credit";
  accounts.forEach((acc, i) => {
    const row = i + 2;
    sheet[`A${row}`] = acc.code;
    sheet[`B${row}`] = acc.name;
    sheet[`C${row}`] = acc.debit;
    sheet[`D${row}`] = acc.debit;
  });
  const totalRow = accounts.length + 2;
  sheet[`A${totalRow}`] = "Total";
  sheet[`C${totalRow}`] = `=SUM(C2:C${totalRow - 1})`;
  sheet[`D${totalRow}`] = `=SUM(D2:D${totalRow - 1})`;
  return sheet;
}
