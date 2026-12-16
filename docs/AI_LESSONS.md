# AI Lessons — read before implementing

- VAT/AR: input VAT 1150, output VAT 2050, receivables 1100. Never post tax to 2100 (bank loans). Taxed invoice must fail clearly if VAT account missing.
- GR/IR clearing is 2015: MIGO credits 2015, MIRO/PO invoice clears 2015 — never double-count expense, never credit suppliers 2010 at goods receipt.
- SAP FB60: rent 1000 + 5% VAT = Dr expense 1000 + Dr input VAT 50 = Cr vendor 1050. Manual 1150 line overrides auto-tax; no double count.
- Standards: 79 academy entries, not 97 (97 = registry rows incl. superseded). Never market 97.
- LIFO is not an allowed IAS 2 valuation option; weighted average formula must be correct. Gross margin != net margin.
- Honest claims: no NFT minting, accreditation, real-jobs or points claims until actually built and proven. Build missing parts; do not delete features to fake completeness.
- Lovable is not synced to GitHub: a merge is not live. Batch Lovable transfers to save credits; verify live after publish.
- CI status may be unreadable via connector: state that honestly, add unit tests, never claim green without evidence.
- Non-SAP simulators (#40-#46): screens/codes/fields/workflows live in `src/lib/erp-simulators.ts` over one balanced engine; UI is `ErpSimulatorWorkbench` inside each hub. Training ledger is browser-local per system (not the shared ERP ledger, no points) — do not claim server persistence. Bank is 1020, depreciation 6030/1501; control accounts (1100/2010/1150/2050) and 2100 are blocked for manual journals.
