# BMK video production pipeline (open source, owned)

Owner rules: video shows the real-program screens of the program the user
chose; language follows platform UI language with a manual AR/EN toggle;
Arabic dialect follows the chosen country; English terms are pronounced in
English (FB60 = "FB Sixty") while screen text keeps the real code.

## Stack
| Layer | Tool | Licence |
|---|---|---|
| Scenes/screens | HyperFrames (HTML/CSS, `templates/`) | Apache-2.0 |
| Arabic voice | Nabra MSA / Saudi; Egyptian experimental | Apache-2.0 (Egyptian data unclear) |
| English voice + English terms | Kokoro-82M | Apache-2.0 |
| Captions/timing | faster-whisper check + authored SRT, libass/HarfBuzz | MIT / LGPL |
| Assembly | FFmpeg (`loudnorm`, subtitle burn-in) | LGPL default build |

Banned commercially: Wav2Lip, Coqui XTTS-v2, Piper Kareem. See LICENCES.md.

## Use
```bash
npm run video:check                 # what is installed here
npm run video:plan -- tools/video/lessons/sap-fb60.json EG ar
npm run video:plan -- tools/video/lessons/sap-fb60.json SA ar
npm run video:plan -- tools/video/lessons/sap-fb60.json AE en
```
Plan output (segments, voice routing, SRT, FFmpeg command) lands in
`tools/video/out/<lesson>-<country>-<lang>/`. Rendering a template needs
HyperFrames + headless Chrome; TTS needs the Nabra/Kokoro model downloads
(Hugging Face `oddadmix/Nabra-82M-v0.1`, `oddadmix/Nabra-Saudi-82M`,
Kokoro-82M) — models are never committed to git. Pin versions and re-check
licences of the exact packages/models before commercial release.

## Adding a lesson/program
Copy `lessons/sap-fb60.json`: one template per program screen set, variants
per country (tax/zakat/insurance content differs: Egypt VAT 14%, Saudi
VAT 15% + zakat + GOSI, UAE VAT 5% no zakat) × language × dialect.
Pronunciation additions go in `src/lib/pronunciation.ts` with a test.
Player language logic: `src/lib/video-language.ts`; toggle UI in
`StandardVideos`. Coverage stays honest: a video is "published" only with
real URL + source + rights + duration (`src/lib/video-catalog.ts`).
