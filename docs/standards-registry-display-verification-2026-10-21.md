# Standards registry display fix — 21 October 2026

## Scope

`/admin/standards` now renders the updated `standards_registry` through the existing authenticated, admin-checked `listStandards` server function, with a Query-backed route loader. It no longer renders the legacy seven-entry configuration editor or journal playground. The underlying `standards_config`, journal validator, accounting logic, database policies and data remain unchanged.

The screen is read-only. Filters/search are URL-backed. Each row shows its bilingual name, stored status, version, publication/effective dates, available summary and allowlisted HTTPS official source. Superseded dates are labelled historical; future standards are explicitly not current. Stored statuses are authoritative rather than inferred from historical dates. All statuses appear by default.

## Actual verification

Tests ran against the local development app at `http://localhost:8080`, using the owner's real admin session and current shared registry data. No mocked rows were used for browser checks.

| Check | Result |
|---|---|
| Read-only database count | 97 rows: 83 active, 10 superseded, 4 not yet effective |
| Arabic display | RTL, all 97 rows rendered; status counts matched database |
| Future filter | Four rows; IFRS 18 effective 2027 and IPSASB-SRS1 effective 2028 visible |
| Superseded filter | Ten rows; IPSAS 13 included, active IPSAS 18 excluded |
| English display | LTR, all 97 rows rendered; search for IPSAS 18 returned one active row |
| Visitor page | Redirect to `/auth`, no registry cards exposed |
| Anonymous replay of real registry GET RPC | Two requests denied with authorization errors, no future-standard content leaked; response payload checked rather than relying on HTTP status |
| Mobile 384 × 702 | No horizontal overflow; screenshot inspected |
| Uncaught browser errors | None |
| Unit tests | 18/18 across registry filters/official links and existing standards rules |
| Automatic preview build | Latest entry `build OK` at 06:47:37 UTC |

Browser evidence: `/tmp/browser/standards-registry/` (temporary screenshots and verification script). The first browser attempts exposed a missing exact accessible control name; explicit bilingual accessible labels were added, and the final run completed successfully.

## Permissions and limits

- The existing authenticated layout and `PageGate` admin UI guard remain in place. Registry reads still require `requireSupabaseAuth` and server-side `am_i_admin()` before any SELECT.
- Anonymous direct database access remains limited to active rows under the existing policy. This was not expanded: future/superseded registry UI remains admin-only.
- Authenticated non-admin browser verification was not exercised; it needs an explicitly identified second account. No role/user/database fixtures were created.
- This is a preview/local fix, **not a new production deployment**. The published page remains unchanged until a separately requested publish.
- No migration, database write, secret change, payment change, CI rerun, merge or publishing operation occurred. No accounting interpretation or rule was changed.
- No manual application build/typecheck was invoked; the preview's automatic build signal and runtime flow were checked.