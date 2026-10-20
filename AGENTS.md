<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Server actions verify parent-record ownership before child reads or writes; RLS remains a second boundary, including test-mode clients.
- Learning completion uses shared rules in `src/lib/learning-rules.ts`; enrollment and submitted-but-unreviewed work are not earned completion.
- Journal input uses `src/lib/journal-validation.ts` with cents-based balancing and account ownership checks before persistence.
- Dashboard next-step summaries read only authenticated user-owned records; public accounting drills remain explicitly labeled simulations, not credentials or ledger postings.
- Workspace AI task briefs and evaluations use shared validated schemas; invalid output must not create a task or invent a grade.
- The floating coach starts collapsed and remains viewport-bounded so it does not obstruct mobile workflows.
