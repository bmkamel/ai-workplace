# AI free-first + video-per-standard plan (execution start, 2026-12-16)

## AI routing (implemented)
- `src/lib/ai-routing.ts`: tiers (free → near-free → local opt-in → paid). Lovable is **paid**, not free.
  Gemini free tier added (`GEMINI_API_KEY` / `GOOGLE_GENERATIVE_AI_API_KEY`), then Groq, OpenRouter free,
  Cerebras, Mistral, Together, SambaNova, Cohere, HuggingFace; near-free DeepSeek/Hyperbolic; paid last.
- Chain includes only providers with a credential actually configured (env or `ai_provider_keys` row),
  respecting admin `ai_providers` enable/priority inside a tier. No key anywhere → `missing_key` error,
  surface honestly disabled, attempt logged. Ollama excluded unless `AI_ALLOW_OLLAMA=1` (localhost in cloud).
- Unpinned surfaces: workforce, Future Leaders mentor, admin AI content, assistant default (DB-pinned
  agents keep their provider/model). Interview calls now pass `userId` → daily cap + usage log apply.
- `src/lib/ai-surfaces.ts`: defined agents — assistant, manager, interview, CV, task explainer — with
  grounded bilingual system prompts (cite standard, never invent figures/regulations, admit uncertainty).
- Health: `getAIHealth` server fn (admin-only) → configured providers (presence only), effective chain,
  daily limit. Existing probe (`probeAllProviders`) unchanged.

### Keys to set (names only — hosting env or /admin/ai-providers; at least ONE free key)
GEMINI_API_KEY · GROQ_API_KEY · OPENROUTER_API_KEY · CEREBRAS_API_KEY · MISTRAL_API_KEY ·
TOGETHER_API_KEY · SAMBANOVA_API_KEY · COHERE_API_KEY · HUGGINGFACE_API_KEY ·
near-free: DEEPSEEK_API_KEY · HYPERBOLIC_API_KEY · paid fallback: LOVABLE_API_KEY · OPENAI_API_KEY
Optional: AI_DAILY_CALL_LIMIT (default 200), AI_ALLOW_OLLAMA=1 (local dev only).

Still Lovable-bound (next batch): KB embeddings, TTS, transcription, avatar — need `LOVABLE_API_KEY`
or a free alternative; voice realtime/clone remain disabled until keys are added in /admin/integrations.

## Video per standard/module (plan + structure; coverage honest)
- Audit reality: **0 embedded educational videos in code**; 79 academy standards (41 IFRS/IAS + 38 IPSAS),
  14 training-catalog items, 17 office lessons, 8 ERP simulators — none with a video field/URL.
  `standard_videos` live row count unverified (admin-entered only). Published coverage in code: **0%**.
- `src/lib/video-catalog.ts`: plan builder (Arabic-first entry per standard/module), merge with real
  entries, validation (published ⇒ https URL + source + rights + duration), honest coverage %.
- `data/video-manifest.json` + `scripts/seed-standard-videos.mjs` (dry-run default; `--apply` needs
  SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY env) seed published rows in bulk with source/rights.
- Migration `20261216220000_standard_videos_metadata.sql`: duration_sec, transcript, source, rights,
  status. UI falls back to base columns until applied on Lovable Cloud.
- `StandardVideos`: UI-language filter, title/duration/language, transcript disclosure, honest
  "in production" empty state instead of silent hiding.
- Claims fixed to reality: explainer narration no longer says every standard has videos;
  training catalog no longer advertises "videos" method for IFRS/IPSAS/ERP until coverage exists.

### Production order
1. Arabic explainer per standard (79), batch-produced/licensed with documented rights → manifest → seed.
2. English versions; 8 ERP simulator + 17 office-lesson shorts.
3. Restore marketing claims only when published coverage backs them.
