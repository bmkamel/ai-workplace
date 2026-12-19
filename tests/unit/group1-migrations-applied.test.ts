import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const applied = [
  'db/proposed/0016_graded_attempt_evidence.sql',
  'db/proposed/0021_self_approval_guards.sql',
  'db/proposed/0022_security_findings_20261219.sql',
];

describe('Group 1 migrations applied 2026-12-19', () => {
  it('each file is marked applied and warns against Drizzle copies', () => {
    for (const f of applied) {
      const sql = readFileSync(f, 'utf8');
      expect(sql).toContain('APPLIED to production 2026-12-19');
      expect(sql).toContain('do not copy');
      expect(sql).not.toContain('PROPOSED ONLY');
    }
  });
  it('a rollback file exists for each applied migration', () => {
    for (const f of applied) {
      expect(existsSync(f.replace(/\.sql$/, '.rollback.sql'))).toBe(true);
    }
  });
});
