import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section } from "@/components/site/Section";
import { TRACK_IP_DISCLAIMER, getTrack, type TrackId } from "@/data/career-tracks";
import {
  buildMockExam,
  evaluateReadiness,
  scoreMockExam,
  type MockResult,
  type TrackAttemptEvidence,
} from "@/lib/career-tracks";

export const Route = createFileRoute("/tracks/$trackId")({
  component: TrackDetailPage,
});

function loadAttempts(trackId: string): TrackAttemptEvidence[] {
  try {
    const raw = window.localStorage.getItem(`bmk.trackAttempts.${trackId}`);
    return raw ? (JSON.parse(raw) as TrackAttemptEvidence[]) : [];
  } catch {
    return [];
  }
}

function TrackDetailPage() {
  const { trackId } = Route.useParams();
  const { lang } = useLang();
  const isAr = lang === "ar";
  const track = getTrack(trackId);
  const [seed, setSeed] = useState(42);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<MockResult | null>(null);
  const [attempts, setAttempts] = useState<TrackAttemptEvidence[]>(() =>
    typeof window === "undefined" ? [] : loadAttempts(trackId),
  );
  const exam = useMemo(
    () => (track ? buildMockExam(track.id as TrackId, seed) : []),
    [track, seed],
  );

  if (!track) {
    return (
      <Section>
        <p className="text-cream/80">{isAr ? "مسار غير موجود." : "Track not found."}</p>
        <a href="/tracks" className="text-gold underline">{isAr ? "كل المسارات" : "All tracks"}</a>
      </Section>
    );
  }

  const gate = evaluateReadiness(
    attempts.map((a) => ({
      trackId: track.id, total: a.total, correct: a.correct,
      scorePct: a.scorePct, passed: a.scorePct >= 75,
      byModule: [], weakModules: a.weakModules,
    })),
  );

  const submit = () => {
    const scored = scoreMockExam(track.id, answers, exam);
    setResult(scored);
    const attempt: TrackAttemptEvidence = {
      trackId: track.id, scorePct: scored.scorePct, correct: scored.correct,
      total: scored.total, weakModules: scored.weakModules,
      takenAt: new Date().toISOString(),
      // Local practice evidence only; certificate issuance must re-score
      // server-side before this can count as verified evidence.
      serverVerified: false,
    };
    const next = [...attempts, attempt];
    setAttempts(next);
    try {
      window.localStorage.setItem(`bmk.trackAttempts.${track.id}`, JSON.stringify(next));
    } catch { /* ignore */ }
  };

  return (
    <>
      <PageHeader
        title={isAr ? track.name.ar : track.name.en}
        subtitle={isAr ? track.tagline.ar : track.tagline.en}
      />
      <Section>
        <p className="mb-8 rounded-md border border-gold/30 bg-gold/10 p-4 text-sm leading-relaxed text-cream/85">
          {isAr ? TRACK_IP_DISCLAIMER.ar : TRACK_IP_DISCLAIMER.en}
        </p>

        <h2 className="font-display text-2xl font-bold text-cream mb-4">
          {isAr ? "وحدات المنهج" : "Curriculum modules"}
        </h2>
        <div className="grid md:grid-cols-2 gap-5 mb-12">
          {track.modules.map((mod, i) => (
            <div key={mod.id} className="card-elevated p-6">
              <h3 className="font-display text-lg font-bold text-cream">
                {i + 1}. {isAr ? mod.title.ar : mod.title.en}
                <span className="ms-2 text-xs font-normal text-cream/55">
                  {mod.minutes} {isAr ? "دقيقة" : "min"}
                </span>
              </h3>
              <ul className="mt-3 list-disc ps-5 text-sm text-cream/75 space-y-1">
                {(isAr ? mod.outcomes.ar : mod.outcomes.en).map((o) => <li key={o}>{o}</li>)}
              </ul>
              <p className="mt-3 text-xs text-cream/55">
                {(isAr ? mod.lessons.ar : mod.lessons.en).join(" · ")}
              </p>
            </div>
          ))}
        </div>

        <h2 className="font-display text-2xl font-bold text-cream mb-2">
          {isAr ? "الامتحان التجريبي" : "Mock exam"}
        </h2>
        <p className="text-sm text-cream/65 mb-6">
          {exam.length} {isAr ? "سؤالاً أصلياً من BMK. النجاح من 75%." : "original BMK questions. Pass mark 75%."}
        </p>
        <div className="space-y-6">
          {exam.map((q, qi) => (
            <fieldset key={q.id} className="card-elevated p-6">
              <legend className="font-semibold text-cream">
                {qi + 1}. {isAr ? q.prompt.ar : q.prompt.en}
              </legend>
              <div className="mt-3 space-y-2">
                {(isAr ? q.options.ar : q.options.en).map((opt, oi) => (
                  <label key={oi} className="flex items-center gap-2 text-sm text-cream/80">
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === oi}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    />
                    {opt}
                  </label>
                ))}
              </div>
              {result && (
                <p className={`mt-3 text-sm ${answers[q.id] === q.correct ? "text-emerald-300" : "text-rose-300"}`}>
                  {answers[q.id] === q.correct
                    ? (isAr ? "صحيح. " : "Correct. ")
                    : (isAr ? "غير صحيح. " : "Incorrect. ")}
                  {isAr ? q.explanation.ar : q.explanation.en}
                </p>
              )}
            </fieldset>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={submit} className="bg-gold text-navy-deep px-5 py-2.5 rounded-md font-semibold text-sm hover:bg-gold/90">
            {isAr ? "تسليم وتصحيح" : "Submit & score"}
          </button>
          <button
            onClick={() => { setSeed((s) => s + 1); setAnswers({}); setResult(null); }}
            className="border border-cream/30 text-cream px-5 py-2.5 rounded-md font-semibold text-sm"
          >
            {isAr ? "امتحان جديد بترتيب مختلف" : "New shuffled exam"}
          </button>
        </div>

        {result && (
          <div className="card-elevated p-6 mt-8">
            <p className="font-display text-xl font-bold text-cream">
              {isAr ? "النتيجة" : "Score"}: {result.scorePct}% ({result.correct}/{result.total}) —{" "}
              {result.passed ? (isAr ? "ناجح" : "Passed") : (isAr ? "لم يصل لحد النجاح بعد" : "Below pass mark yet")}
            </p>
            <ul className="mt-3 text-sm text-cream/75 space-y-1">
              {result.byModule.map((m) => {
                const mod = track.modules.find((x) => x.id === m.moduleId);
                return (
                  <li key={m.moduleId}>
                    {mod ? (isAr ? mod.title.ar : mod.title.en) : m.moduleId}: {m.scorePct}% ({m.correct}/{m.total})
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="card-elevated p-6 mt-8">
          <h3 className="font-display text-lg font-bold text-cream">
            {isAr ? "بوابة الجاهزية" : "Readiness gate"}
          </h3>
          <p className="mt-2 text-sm text-cream/75">
            {gate.ready
              ? (isAr ? "اجتزت بوابة الجاهزية الداخلية. هذا لا يضمن نتيجة أي امتحان خارجي." : "You passed the internal readiness gate. This guarantees no external exam result.")
              : (isAr ? "لم تُجتز بعد:" : "Not passed yet:")}
          </p>
          {!gate.ready && (
            <ul className="mt-2 list-disc ps-5 text-sm text-cream/75 space-y-1">
              {gate.reasons.map((r) => <li key={r.en}>{isAr ? r.ar : r.en}</li>)}
            </ul>
          )}
          <p className="mt-3 text-xs text-cream/55">
            {isAr
              ? `محاولات محفوظة محلياً: ${attempts.length}. تُحتسب دليلاً للشهادة فقط بعد إعادة تصحيح خادمية.`
              : `Locally saved attempts: ${attempts.length}. They count as certificate evidence only after server-side re-scoring.`}
          </p>
        </div>
      </Section>
    </>
  );
}
