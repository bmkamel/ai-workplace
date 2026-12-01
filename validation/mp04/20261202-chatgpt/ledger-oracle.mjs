// Independent exact-decimal oracle for G4; not a production posting implementation.
export function cents(value) {
  if (typeof value !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(value)) throw new Error('invalid monetary amount');
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}
export function verifyJournal(lines, accounts, scope) {
  if (!Array.isArray(lines) || lines.length < 2 || lines.length > 100) throw new Error('line count');
  let debit = 0n, credit = 0n;
  for (const line of lines) {
    const account = accounts.get(line.account_id);
    if (!account || !account.active || account.owner !== scope.owner || account.session !== scope.session || account.company !== scope.company) throw new Error('account scope');
    const d = cents(line.debit), c = cents(line.credit);
    if ((d === 0n) === (c === 0n)) throw new Error('one positive side');
    debit += d; credit += c;
  }
  if (debit !== credit) throw new Error('unbalanced');
  return debit;
}
export function trialBalance(journals) {
  const result = new Map();
  for (const journal of journals) {
    if (journal.status !== 'posted') continue;
    for (const line of journal.lines) {
      const row = result.get(line.account_id) ?? {debit: 0n, credit: 0n};
      row.debit += cents(line.debit); row.credit += cents(line.credit);
      result.set(line.account_id, row);
    }
  }
  return result;
}
