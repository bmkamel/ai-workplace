# Power BI + Power Query interactive lab

Added 2026-12-19 (owner question: was Power BI / Power Query teaching added?).

## What existed before
- Power BI: 3 graded text/file tasks in the Microsoft suite
  (`powerbi-dataset`, `powerbi-dax`, `powerbi-dashboard` in
  `src/data/microsoft-suite.ts`), a suite-track entry, and homepage wording
  honestly stating "lessons only, not an in-platform simulator".
- Power Query: one office lesson (`xl-07-powerquery`, AR + EN), one Excel
  curriculum module (`power-query` in `src/data/excel-curriculum.ts`) and one
  sheet task. No interactive Power BI environment.

## What this adds
`PowerBiPowerQueryLab` in Office Skills → Practice tab: a complete
five-stage interactive unit — (1) Power Query cleaning steps with live table
preview, (2) star-schema modelling, (3) DAX measures + cleaned totals,
(4) dashboard visuals/slicers with a live region slicer and bar chart,
(5) publishing governance (RLS, scheduled refresh, workspace roles,
sensitivity labels) — ending with an unaided transfer case (new month file,
Refresh). Socratic hints, formal Arabic + English, RTL-aware.

Grading is deterministic and server-side (`src/lib/powerbi-lab-grader.ts`,
never imported by the client; shared data in `powerbi-lab-shared.ts` carries
no answers). Evidence saves through `submitPracticeEvidence` as
`practice:interactive:powerbi-powerquery-lab`, `credential_eligible: false`.

Honesty: original BMK training simulation modelled on the Power BI
environment — not Microsoft software, not Microsoft certification. Homepage
software note updated accordingly; ERPNext remains lessons-only.
