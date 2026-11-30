import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export function validateScope(scope, ledger) {
  const approved = [...scope.matchAll(/^- (ECS-S\d{2}-\d{2}) — (.+)$/gm)];
  assert.equal(approved.length, 136, 'approved scope count');
  const names = new Map(approved.map(([, id, name]) => [id, name.trim()]));
  assert.equal(names.size, approved.length, 'duplicate scope ID');
  const [header, ...rows] = ledger.trimEnd().split(/\r?\n/);
  assert.equal(header, 'id\tname\towner\tgate\tstatus\tevidence\tcommit_pr');
  assert.equal(rows.length, names.size, 'ledger count');
  const seen = new Set();
  for (const row of rows) {
    const [id, name, owner, gate, status, evidence, commit] = row.split('\t');
    assert.ok(names.has(id) && !seen.has(id), `unexpected/duplicate ${id}`);
    assert.equal(name, names.get(id), `scope drift ${id}`);
    assert.ok(owner && gate && status, `missing routing ${id}`);
    if (status === 'PASS' || status === 'ACCEPTED') assert.ok(evidence && commit, `missing proof ${id}`);
    seen.add(id);
  }
  return seen.size;
}

if (process.argv[2] === '--repo') {
  console.log(`Scope IDs verified: ${validateScope(readFileSync('docs/ecs-approved-scope.md', 'utf8'), readFileSync('docs/ecs-requirements-traceability.tsv', 'utf8'))}`);
}
