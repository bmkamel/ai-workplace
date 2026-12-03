# Enterprise Career Simulation Platform — Guidelines

## Components

The design system exports these components — import them from `@ws-hebam4ikrwarpzrinjga/3156d2e7-b276-4e7c-9a08-a71e3aa9c49b` and compose them before building anything from scratch:

`AIGatewayError`, `AccountingCyclePractice`, `BulletList`, `Button`, `CapstoneRunner`, `CelebrationOverlay`, `Constants`, `D365CommandBar`, `D365Page`, `D365Tile`, `D365TopBar`, `DailyFocusCard`, `DiagOverlay`, `ExternalJobsFeed`, `FeatureCard`, `GeneratedTask`, `GrowthCard`, `InstallAppButton`, `InterviewEvaluation`, `JournalInput`, `JourneyProgressPanel`, `LanguageProvider`, `LearnerNextStep`, `MiniAssessment`, `NotificationsBell`, `NsPortlet`, `NsRecordHeader`, `NsTopBar`, `OdooAppTile`, `OdooKanbanCard`, `OdooKanbanColumn`, `OdooTopBar`, `OracleBadge`, `OracleBtn`, `OracleInfolet`, `OracleTopBar`, `OracleWorkbench`, `PageGate`, `PageHeader`, `PaypalSandboxDraftStore`, `PaypalSubscriptions`, `PlatformExplainer`, `PracticeLab`, `PreviewModeBanner`, `QboCard`, `QboPill`, `QboShell`, `QuestMascot`, `SageCard`, `SagePage`, `SageTopBar`, `SapBtn`, `SapField`, `SapObjectHeader`, `SapPanel`, `SapShellBar`, `SapStatusStrip`, `SapTile`, `SectionHeading`, `Section`, `SelectionReader`, `ShareButtons`, `SiteFooter`, `SiteHeader`, `SocialProof`, `StandardVideos`, `StandardsRegistryError`, `StudioGithubError`, `TTSReader`, `TaskEvaluation`, `TemplateCard`, `ThemeProvider`, `ThemeSwitcher`, `VideoHero`, `WdSection`, `WdTopBar`, `WdWorklet`

Per-component details (import stanzas, props, variants, examples) live in `.lovable/rules/libraries/{slug}/components.md` — on disk, not auto-loaded. Read that file or the component source when the name alone isn't enough.

## Theme Files

The design system's theme is delivered through the following files. The author's original source files carry the full wiring the design system needs — variable declarations, framework-specific directives, provider objects, etc. — and are the canonical import target.

- `@ws-hebam4ikrwarpzrinjga/3156d2e7-b276-4e7c-9a08-a71e3aa9c49b/styles.css` (source — preferred import)
- `@ws-hebam4ikrwarpzrinjga/3156d2e7-b276-4e7c-9a08-a71e3aa9c49b/dist/tokens.css` (auto-generated flat list of CSS custom properties — a raw-values fallback only; does NOT carry framework-specific wiring that the source files above provide)

