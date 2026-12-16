# Video tool licences (engineering summary, not legal advice)

- HyperFrames: Apache-2.0, no per-video fee, no company-size cap. Pin a
  version; some transitive npm packages lack licence fields — audit the
  exact installed set before commercial production.
- Remotion: NOT fully open; free commercially up to 3 people, then paid.
  Fallback only, never sole dependency.
- Nabra-82M (MSA, needs tashkeel) and Nabra-Saudi-82M: Apache-2.0.
  Nabra Egyptian: code Apache-2.0 but training-data licence unstated and
  some phonemes follow MSA rules — experimental/internal until clarified
  and listening-tested. UAE/Gulf: no licensed open model yet; start MSA or
  Saudi, evaluate.
- Kokoro-82M: Apache-2.0 including weights; English + English terms inside
  Arabic narration.
- faster-whisper MIT; WhisperX BSD; captions authored from script, whisper
  only checks timing (dialect/code-switching weakens transcription).
- FFmpeg LGPL-2.1+ by default; GPL parts (e.g. libx264) make that build GPL.
  Producing videos for sale is fine; distributing a bundled binary triggers
  licence duties. Codec patents are separate.
- BANNED for commercial output: Wav2Lip (LRS2 non-commercial), Coqui
  XTTS-v2 (CPML non-commercial weights+outputs, vendor closed), Piper
  Kareem (inherits Lessac non-commercial data), free cloud TTS whose terms
  do not grant commercial rights.
- Virtual presenter (optional, later): SadTalker/MuseTalk with component
  audit + GPU; LivePortrait needs InsightFace model replacement first.
- Simulator screens are original BMK training replicas modelled on real
  layouts/codes; no vendor assets/code/logos, no affiliation claims.
Re-verify every pinned version's licence before selling output.
