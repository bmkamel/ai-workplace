# SAP-style training simulator (BMK)

Independent training simulation. It is not affiliated with, endorsed by, or
certified by SAP SE. SAP, and the names of SAP products/services mentioned,
are trademarks of SAP SE. Screens are original simulations of common
accounting workflows for education. Company code 1000 "BMK Trading LLC" and
all seed vendors/customers/materials are fictional.

## Engine (`src/lib/sap-posting.ts`)

Pure, unit-tested (`tests/unit/sap-posting.test.ts`) atomic posting engine:
every document is fully validated before commit (balance to the cent in
integer cents, OB52-style closed-period block, duplicate vendor invoice
check, reconciliation-account protection for 2010/1100, cost-center field
status on P&L accounts) and a failed posting leaves state untouched.
Document types carry fiscal-year number ranges (SA/KR/KZ/KG/DR/DZ/DG/RE/WE/
WL/RV/AB/ZP); posting keys are derived (40/50 GL, 31/21 vendor, 01/11
customer, 70/75 asset) and shown in FB03. Tax codes (V1/A1 UAE 5%, V2/A2
Saudi 15%, V0/A0 0%) generate VAT lines to 1150 (input) / 2050 (output) —
never typed, never to 2100. Open items (vendor/customer/GR-IR 2015/bank
clearing 1015) carry cleared/open status with clearing document links.
Park (FV50-style) vs post, FB08 reversal with linked mirror document, and
simulate-before-post are supported.

Procure-to-pay: ME21N purchase order (no FI posting) → MIGO goods receipt
WE (Dr 1200 / Cr GR/IR 2015; AP untouched, no double liability) → MIRO
invoice verification RE (Dr 2015 expected value ± price difference 5090,
Dr 1150 VAT, Cr vendor 2010 gross). Quantity above goods-received quantity
is a hard error (GR-based IV); price variance beyond tolerance (5%, min
1.00) posts blocked for payment until MRBR release. F110 proposal lists
payable items and exceptions with reasons; the run posts one ZP document
per vendor (Dr 2010 / Cr 1015) and clears the paid items.

Account-number note: the platform COA already uses 1010 for Cash on Hand
and 6080 for Professional Fees, so bank clearing is 1015, bank is 1020,
price difference is 5090 and GR/IR clearing is 2015 (added to the COA seed;
existing charts get missing accounts added on re-seed).

## Screens (original BMK UI, command field `/nFB50` etc.)

FB50 G/L document (simulate/park/post), MIRO three-way match, FBL1N vendor
line items, FBL5N customer line items, FB03 document display with document
flow (PO → GR → invoice → payment) and FB08 reversal / MRBR release, F110
automatic payment program. Existing FB60/FB70/ME21N/MIGO screens remain
database-backed; the new screens run on the engine with a resettable
per-browser training dataset seeded with a fictional P2P scenario.

## Not yet built (next batches per spec)

BP master data with FLVN/FLCU roles, F-53/F-28 manual payments, FBL3N/FS10N/
F.01 reporting, OB52 UI, VA01/VL01N/VF01 order-to-cash, AS01/AFAB assets,
month-end close checklist, guided/assessment modes with persisted scoring,
and server-side persistence of simulator documents (needs a database
migration applied through the managed builder).
