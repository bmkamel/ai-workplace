# Microsoft 365 practical suite + retention loop (foundation)

24 original BMK graded tasks: Excel, Word, Outlook, PowerPoint, Teams,
OneDrive, SharePoint, Power BI — 3 levels each, AR/EN briefs, starter files,
transparent deterministic rubric (`src/data/microsoft-suite.ts`,
`src/lib/microsoft-suite.ts`). Surfaced in Office Skills → Practice tab
(`MicrosoftSuitePanel`). Evidence persists server-side re-scored in the
existing `mini_challenge_attempts` table as `practice:microsoft:<taskId>`
(no migration, zero Lovable) and appears on the experience-certificate
transcript via `practice-evidence`.

Honest limits: not Microsoft certification/affiliation/accreditation.
CSV/text files are read directly, XLSX is extracted in-browser; DOCX/PPTX
binary parsing is not claimed — learners paste the document outline and the
file name is format-checked. Submitted content is not stored (metadata only).

Retention (`src/lib/retention-loop.ts`): living virtual job brief from the
manager, colleague recall of open/passed work, country+program
personalisation, anti-churn milestones and winback at 3/7 inactive days,
progress value report. Money ROI is computed only from a learner-supplied
hourly value (otherwise null); practice hours are a stated 35-min/attempt
estimate. Next: binary DOCX/PPTX extraction, dashboard placement, pressure
events bound to suite deadlines, persisted country/program preference.
