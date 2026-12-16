# BMK training simulator · company 1000

BMK Career Simulation is an independent training simulator. It is not affiliated
with, endorsed by, or certified by SAP SE. SAP and the names of SAP products and
services are trademarks of SAP SE. The screens are original educational work.
The seed company, partners and transactions are fictional.

## Posting and storage

Open `/erp-sap`, pick a tile or enter a command such as `/nF-53` in the workbench.
Guided practice shows bilingual instructions and checks four exercises against posted
documents and clearing links. Free practice uses the same validations. Exercise
feedback is local and grants no credit or credential.

All P0 transactions share one browser ledger per signed-in user and country.
The initial pack follows onboarding, falling back to Egypt. Changing packs switches
ledgers. The tax profile drives currency precision and tax codes. The historical
`*Cents` fields hold integer minor units, including three decimals for KWD, OMR and BHD.

| Pack | Standard VAT | Input / output | Currency |
| --- | ---: | --- | --- |
| Egypt | 14% | V3 / A3 | EGP |
| Saudi Arabia | 15% | V2 / A2 | SAR |
| UAE | 5% | V1 / A1 | AED |
| Kuwait | None in force | V0 / A0 | KWD |
| Qatar | None in force | V0 / A0 | QAR |
| Oman | 5% | V4 / A4 | OMR |
| Bahrain | 10% | V5 / A5 | BHD |

V0/A0 also support zero-rated lines. Taxed invoices require 1150/2050 as
applicable. Manual VAT replaces computed VAT for that direction. FB60 rent
of 1,000 in AE produces Dr 6020 1,000 and Dr 1150 50 against Cr 2010 1,050.

The engine checks calendar dates, closed periods, account and partner assignments,
cost centers, duplicate invoices and debit/credit equality. Simulations evaluate
the same posting rules without saving. A successful transaction commits the entire
new snapshot, including counters, inventory, matched quantities and clearing links,
with one localStorage replacement under a Web Lock. An obsolete snapshot, unavailable
lock or storage error prevents publication. Reload a stale tab before retrying.
Reset replaces only the current training ledger after confirmation.

The workbench reads user-owned XK01/XD01 partners alongside the seed partners.
It does not write P0 postings to the shared ERP journal, issue points or require a
database migration. Old server rows and the unscoped v1 browser data remain untouched
and are not imported into the user-specific ledger. Browser data does not sync between
devices and can be lost if storage is cleared. Use a secure browser context with
Web Locks (HTTPS or localhost).

## Practice flows

| Commands | What to check |
| --- | --- |
| FB50 | Simulate, park or post SA. Check the cost center and the balance. FBV0 revalidates a parked document. |
| FB60 / FB70 | Enter vendor KR or customer DR, reference, invoice and posting dates, gross and net items. Compare VAT and AP 2010 or AR 1100. |
| ME21N → MIGO | Create NB purchase order positions, then receive actual whole units with movement 101. WE debits inventory 1200 and credits GR/IR 2015. |
| MIRO | Match a position to eligible receipts in posting sequence. RE debits 2015 at PO value, books price variance to 5090 and input VAT to 1150, and credits 2010 at gross. A price difference over 5% (minimum tolerance one currency unit) blocks payment. Excess quantity or a wrong gross rejects the invoice. |
| VA01 → VL01N → VF01 | Create a sales order and pick the quantity for a full or partial delivery. Movement 601 posts WL at moving-average cost to 5010 against 1200. F2 bills the delivered quantity once, posting RV to 1100 against 4010 and 2050 when taxable. |
| F-53 / F-28 | Select one or more open invoices for the same partner and match the bank amount exactly. KZ debits AP and DZ credits AR. Account 1020 is bank, 1015 is bank clearing. |
| FBL1N / FBL5N | Inspect vendor or customer open and cleared items by partner and key date. Follow document numbers to FB03. |
| FS10N / F.01 | Drill into twelve fiscal periods, then compare balance sheet and period income. Parked entries are excluded. Prior earnings flow to equity. |

Training scope uses one company currency per ledger, whole stock units, one PO
position per receipt or invoice, one material per sales order and full settlement
of selected items. FB03 shows document chains and MRBR releases blocks. FB08
guards cleared or logistics-linked documents against standalone FI reversal.
The existing F110 payment proposal uses the same vendor items and blocks.

## Offline browser verification

Use a local Vite server with a synthetic endpoint. The Playwright script
intercepts requests to that endpoint and blocks other external browser traffic.
No real backend, AI service or credentials are required. Use separate shells.

```sh
VITE_SUPABASE_URL=http://127.0.0.1:54449 VITE_SUPABASE_PUBLISHABLE_KEY=offline-test npm run dev -- --host 127.0.0.1 --port 5173
```

```sh
SAP_EVIDENCE=docs/evidence/sap-p0 python tests/e2e/sap_p0.py
```

Set CHROMIUM if the Chromium executable is outside /usr/bin/chromium.
Omit SAP_EVIDENCE to run without refreshing the screenshots.

[Invoice verification](evidence/sap-p0/miro.png) · [Billing](evidence/sap-p0/billing.png) ·
[Statements](evidence/sap-p0/statements.png) · [Egypt on mobile](evidence/sap-p0/mobile-eg.png)
