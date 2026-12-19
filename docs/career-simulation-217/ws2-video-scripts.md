# WS2 — Video scripts and assets (production-ready, NOT published)

Issue #217 · Workstream 2 · 2026-12-19 · **Published video count: 0.** These are scripts and storyboards only. Nothing here is a published video.

## Licence check (recorded once)
- Narration: must be produced with a tool whose commercial-use licence is confirmed on its own terms page before recording. Not yet confirmed in this run — **blocker for recording, not for scripting**.
- Captions: plain text files (SRT/VTT) authored here; no third-party assets.
- Logo: approved BMK Career Simulation logo (owner-approved 2026-12-18); placement spec in section 5.

## Section plan (Egypt / Saudi Arabia / UAE, core accounting, SAP FB60)

| Ref | Section | Length | Checkpoint links |
|---|---|---|---|
| V-EG-01 | Egypt NOSI: insurable wage floor and ceiling | 2:30 | Egypt NOSI floor/ceiling task in `country-tasks.ts` |
| V-SA-01 | Saudi GOSI: cohort rule and the 2026 step-up | 3:00 | Saudi GOSI task; see WS1 D1 before recording |
| V-AE-01 | UAE GPSSA: contribution split and the AED 20,000 threshold | 2:30 | UAE GPSSA task; see WS1 D2/D3 before recording |
| V-SAP-01 | SAP FB60 vendor invoice entry | 3:00 | SAP simulator T-code screens (FB60) |

## 1. V-EG-01 — Egypt NOSI (Arabic narration, English support text)

**Scene 1 (0:00–0:20) — Title card.** Text: «التأمينات الاجتماعية في مصر — NOSI». Support: "NOSI social insurance — Egypt 2026".

**Scene 2 (0:20–1:00) — Narration (Arabic, formal):**
«في عام 2026 يحسب الاشتراك على الأجر التأميني، وله حد أدنى 2,700 جنيه وحد أقصى 16,700 جنيه شهرياً. إذا كان الراتب أقل من الحد الأدنى يُحسب الاشتراك على 2,700 لا على الراتب الفعلي.»
Support (EN): "Contributions are calculated on the insurable wage: floor EGP 2,700, ceiling EGP 16,700 per month."

**Scene 3 (1:00–2:00) — Worked example on screen:**
- Salary 2,000 EGP → insurable 2,700 → employer 18.75% = **506.25**, employee 11% = **297.00**.
- Salary 20,000 EGP → insurable 16,700 → employer **3,131.25**, employee **1,837.00**.

**Scene 4 (2:00–2:30) — Checkpoint question (on screen):** «ما حصة صاحب العمل لموظف راتبه 2,000 جنيه؟» Answer shown after 5 s: 506.25 EGP. Support: "Employer share on EGP 2,000 salary?"

**Captions:** SRT file, Arabic with English line below each cue. Pronunciation: "NOSI" read as "noh-see".

## 2. V-SA-01 — Saudi GOSI

**Scene 1 (0:00–0:20) — Title.** «التأمينات الاجتماعية GOSI في السعودية». Support: "GOSI — Saudi Arabia".

**Scene 2 (0:20–1:10) — Narration:**
«تحسب اشتراكات GOSI على الأجر الخاضع للاشتراك، وهو الأساسي مع بدل السكن، بحد أدنى 1,500 ريال وحد أقصى 45,000 ريال شهرياً. النسب تختلف حسب تاريخ التسجيل: السعودي المسجل قبل 3 يوليو 2024 يدفع 9.75% ويدفع صاحب العمل 11.75%.»
Support (EN): "Base = basic + housing, SAR 1,500–45,000. Rates depend on registration cohort."

**Scene 3 (1:10–2:20) — Worked example:** Wage 10,000 SAR, legacy Saudi → employer **1,175.00**, employee **975.00**. Overlay (new cohort, from 1 Jul 2026): employer **1,275.00**, employee **1,075.00**.

**Scene 4 (2:20–3:00) — Checkpoint:** «أي نسبة تطبق على سعودي سُجّل بعد 3 يوليو 2024 في يوليو 2026؟» Answer: employee 10.75%, employer 12.75%.

**Gate before recording:** WS1 D1 (task cohort wording) must be corrected by Claude/BMK, and SME must confirm the 2026 step-up.

## 3. V-AE-01 — UAE GPSSA

**Scene 1 (0:00–0:20) — Title.** «التأمينات والمعاشات في الإمارات — GPSSA». Support: "UAE pension and social security — GPSSA".

**Scene 2 (0:20–1:10) — Narration:**
«للمواطن المؤمَّن عليه بعد 31 أكتوبر 2023 يدفع 11% من راتب حساب الاشتراك، ويدفع صاحب العمل 15%. إذا قل راتب حساب الاشتراك عن 20,000 درهم تتحمل الحكومة 2.5% من حصة صاحب العمل.»
Support (EN): "Post-31-Oct-2023 Emirati: employee 11%, employer 15%; government bears 2.5% of employer share below AED 20,000."

**Gate before recording:** WS1 D2 (wording) and D3 (prior-joiner rate) must be resolved by SME. Do not record the prior-joiner sentence until D3 is closed.

**Scene 3 (1:10–2:20) — Worked example:** Contribution salary AED 15,000, new-regime Emirati. Employee 11% = **1,650**; employer 15% less 2.5% government = **12.5% → 1,875**. Show the formula, not a shortcut.

**Scene 4 (2:20–2:30) — Checkpoint:** «ما نسبة الحكومة من حصة صاحب العمل لراتب 15,000 درهم؟» Answer: 2.5 percentage points of contribution salary, i.e. employer effective 12.5%.

## 4. V-SAP-01 — SAP FB60 vendor invoice

**Scene 1 (0:00–0:15) — Title.** «إدخال فاتورة مورد — FB60». Support: "Vendor invoice entry — FB60 (pronounced 'FB Sixty')".

**Scene 2 (0:15–1:30) — On-screen steps matching the simulator's FB60 screen:** open FB60 → enter vendor, invoice date, amount, tax code → post. Narration in formal Arabic; SAP codes read in English. Tax VAT input account 1150; vendor payable 2010; never post to 2100 (short-term loan).

**Scene 3 (1:30–2:45) — Worked example:** Net 1,000 EGP + 14% VAT = 1,140. Debit expense 1,000 and input VAT 1150 140; credit vendor 2010 1,140. Lines balance.

**Scene 4 (2:45–3:00) — Checkpoint:** «أي حساب يقيد ضريبة المدخلات؟» Answer: 1150.

## 5. Asset and placement spec
- Logo: top-right, 120 px wide on 1080p, 24 px margin; never over captions.
- Watermark: none on pilot cuts; logo end card 3 s.
- Captions: Arabic primary (RTL), English line beneath; SRT + VTT per section.
- Transcript: per section, same text as narration.

## 6. Status
- Scripts: drafted. Captions and transcripts: specified, files to be generated at recording.
- Recording: blocked until licence check is recorded and WS1 gates close.
- Published: **0**. Not presented as published anywhere.
