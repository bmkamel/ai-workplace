#!/usr/bin/env bash
# BMK QA — مجموعة فحوصات تُشغّل قبل أي تسليم أو دمج.
# الفحوصات: typecheck (tsgo) + build + smoke تشغيلي للصفحات الأساسية.
# الاستخدام: bash tests/qa/check_all.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

step() { printf "\n\033[1;36m▶ %s\033[0m\n" "$*"; }
ok()   { printf "\033[1;32m✓ %s\033[0m\n" "$*"; }
fail() { printf "\033[1;31m✗ %s\033[0m\n" "$*"; exit 1; }

step "1/3 TypeScript typecheck"
bunx tsgo --noEmit || fail "TypeScript أخطاء"
ok "TypeScript نظيف"

step "2/3 Production build"
bun run build:dev > /tmp/bmk-build.log 2>&1 || { tail -80 /tmp/bmk-build.log; fail "Build فشل"; }
ok "Build نجح"

step "3/3 Smoke tests للصفحات العامة"
# تأكد من تشغيل dev server على :8080 قبل هذا (CI ينفّذ ذلك في خطوة مستقلة)
if ! curl -sf http://localhost:8080 >/dev/null; then
  fail "خادم التطوير غير متاح على :8080 — شغّل bun run dev أولاً"
fi
python3 tests/e2e/smoke_pages.py || fail "Smoke فشل — راجع tests/e2e/screenshots_smoke/summary.json"
ok "كل الصفحات الأساسية تعمل"

printf "\n\033[1;32m✓ جميع فحوصات QA نجحت — جاهز للتسليم\033[0m\n"
