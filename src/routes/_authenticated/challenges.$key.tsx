import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useLang } from "@/i18n/LanguageProvider";
import { useQuery } from "@tanstack/react-query";
import {
  getChallengePublic,
  submitMiniChallenge,
  type PublicMiniChallenge,
} from "@/lib/mini-challenges.functions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  Plus,
  Trash2,
  ArrowLeft,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/challenges/$key")({
  head: ({ params }) => ({ meta: [{ title: `تحدي ${params.key} — Challenge` }] }),
  component: ChallengeRunner,
});

type GradeResp = {
  attemptId?: string;
  status?: "graded" | "not_graded";
  score: number;
  maxScore: number;
  passed: boolean;
  feedback: string;
  strengths: string[];
  weakAreas: string[];
  xpAwarded: number;
  explanationAr?: string;
  explanationEn?: string;
};

function ChallengeRunner() {
  const { key } = Route.useParams();
  const { lang } = useLang();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const submit = useServerFn(submitMiniChallenge);
  const fetchChallenge = useServerFn(getChallengePublic);
  const { data: challenge, isLoading: challengeLoading } = useQuery({
    queryKey: ["mini-challenge", key],
    queryFn: () => fetchChallenge({ data: { key } }),
  });

  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<GradeResp | null>(null);

  // local state — kept in one place
  const [mcqChoice, setMcqChoice] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [jlines, setJlines] = useState<Array<{ account: string; debit: string; credit: string }>>([
    { account: "", debit: "", credit: "" },
    { account: "", debit: "", credit: "" },
  ]);

  if (challengeLoading) {
    return (
      <div className="container mx-auto p-6">
        <p>{lang === "ar" ? "جارٍ تحميل التحدي…" : "Loading challenge…"}</p>
      </div>
    );
  }
  if (!challenge) {
    return (
      <div className="container mx-auto p-6">
        <p>{lang === "ar" ? "التحدي غير موجود." : "Challenge not found."}</p>
        <Link to="/challenges">
          <Button variant="outline" className="mt-3">{lang === "ar" ? "العودة" : "Back"}</Button>
        </Link>
      </div>
    );
  }

  async function onSubmit() {
    if (!challenge) return;
    setBusy(true);
    try {
      const base = {
        challengeKey: challenge.key,
        challengeType: challenge.type,
        stage: challenge.stage,
        lang,
      };
      let payload: Record<string, unknown>;
      if (challenge.type === "mcq") {
        // Correct answer is resolved server-side from the catalog.
        payload = { ...base, selectedOptionKey: mcqChoice };
      } else if (challenge.type === "journal") {
        payload = {
          ...base,
          journalLines: jlines
            .filter((l) => l.account.trim())
            .map((l) => ({
              account: l.account.trim(),
              debit: Number(l.debit) || 0,
              credit: Number(l.credit) || 0,
            })),
        };
      } else {
        // Question/rubric/topic are loaded server-side from the catalog.
        payload = { ...base, answer };
      }
      const r = (await submit({ data: payload as never })) as GradeResp;
      setResult(r);
      qc.invalidateQueries({ queryKey: ["mini-challenge-stats"] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error";
      setResult({
        attemptId: undefined,
        score: 0,
        maxScore: 100,
        passed: false,
        feedback: msg,
        strengths: [],
        weakAreas: [lang === "ar" ? "تعذّر إرسال التحدي" : "Could not submit"],
        xpAwarded: 0,
      });
    } finally {
      setBusy(false);
    }
  }

  function resetForRetry() {
    setResult(null);
    setMcqChoice("");
    setAnswer("");
    setJlines([
      { account: "", debit: "", credit: "" },
      { account: "", debit: "", credit: "" },
    ]);
  }

  return (
    <div className="container mx-auto p-6 max-w-3xl space-y-6">
      <button
        onClick={() => navigate({ to: "/challenges" })}
        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
      >
        <ArrowLeft className="h-4 w-4" /> {lang === "ar" ? "كل التحديات" : "All challenges"}
      </button>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="secondary">{challenge.topic}</Badge>
          <Badge variant="outline">{challenge.xp} XP</Badge>
        </div>
        <h1 className="text-2xl font-bold">
          {lang === "ar" ? challenge.titleAr : challenge.titleEn}
        </h1>

        {/* Question / scenario */}
        <div className="mt-4 text-base">
          {challenge.type === "mcq" && (
            <p>{lang === "ar" ? (challenge as Extract<PublicMiniChallenge, { type: "mcq" }>).questionAr : (challenge as Extract<PublicMiniChallenge, { type: "mcq" }>).questionEn}</p>
          )}
          {challenge.type === "journal" && (
            <p>{lang === "ar" ? (challenge as Extract<PublicMiniChallenge, { type: "journal" }>).scenarioAr : (challenge as Extract<PublicMiniChallenge, { type: "journal" }>).scenarioEn}</p>
          )}
          {challenge.type === "interview" && (
            <p>{lang === "ar" ? (challenge as Extract<PublicMiniChallenge, { type: "interview" }>).questionAr : (challenge as Extract<PublicMiniChallenge, { type: "interview" }>).questionEn}</p>
          )}
        </div>

        {/* Input UI */}
        {!result && (
          <div className="mt-5 space-y-3">
            {challenge.type === "mcq" &&
              (challenge as Extract<PublicMiniChallenge, { type: "mcq" }>).options.map((o) => {
                const checked = mcqChoice === o.key;
                return (
                  <button
                    key={o.key}
                    onClick={() => setMcqChoice(o.key)}
                    className={`w-full text-left p-3 rounded-lg border transition ${
                      checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <span className="font-mono text-xs me-2 text-muted-foreground">{o.key.toUpperCase()}</span>
                    {lang === "ar" ? o.ar : o.en}
                  </button>
                );
              })}

            {challenge.type === "journal" && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  {lang === "ar"
                    ? "أدخل الحسابات والمبالغ (مدين/دائن). يجب أن يكون القيد متوازناً."
                    : "Enter accounts and amounts (debit/credit). Entry must balance."}
                </p>
                <div className="grid grid-cols-12 gap-2 text-xs text-muted-foreground font-medium px-1">
                  <div className="col-span-6">{lang === "ar" ? "الحساب" : "Account"}</div>
                  <div className="col-span-2 text-right">{lang === "ar" ? "مدين" : "Debit"}</div>
                  <div className="col-span-2 text-right">{lang === "ar" ? "دائن" : "Credit"}</div>
                </div>
                {jlines.map((l, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-6">
                      <Input
                        list={`accounts-${challenge.key}`}
                        placeholder={lang === "ar" ? "اختر حساباً" : "Pick an account"}
                        value={l.account}
                        onChange={(e) => {
                          const v = [...jlines];
                          v[i].account = e.target.value;
                          setJlines(v);
                        }}
                      />
                    </div>
                    <div className="col-span-2">
                      <Input
                        type="number"
                        inputMode="decimal"
                        value={l.debit}
                        onChange={(e) => {
                          const v = [...jlines];
                          v[i].debit = e.target.value;
                          setJlines(v);
                        }}
                      />
                    </div>
                    <div className="col-span-2">
                      <Input
                        type="number"
                        inputMode="decimal"
                        value={l.credit}
                        onChange={(e) => {
                          const v = [...jlines];
                          v[i].credit = e.target.value;
                          setJlines(v);
                        }}
                      />
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setJlines(jlines.filter((_, x) => x !== i))}
                        disabled={jlines.length <= 2}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                <datalist id={`accounts-${challenge.key}`}>
                  {(challenge as Extract<PublicMiniChallenge, { type: "journal" }>).accounts.map((a) => (
                    <option key={a} value={a} />
                  ))}
                </datalist>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setJlines([...jlines, { account: "", debit: "", credit: "" }])}
                >
                  <Plus className="h-4 w-4 me-1" /> {lang === "ar" ? "سطر" : "Line"}
                </Button>
                {(challenge as Extract<PublicMiniChallenge, { type: "journal" }>).hintAr && (
                  <div className="text-xs text-muted-foreground flex items-start gap-1">
                    <Lightbulb className="h-3.5 w-3.5 mt-0.5" />
                    {lang === "ar" ? (challenge as Extract<PublicMiniChallenge, { type: "journal" }>).hintAr : (challenge as Extract<PublicMiniChallenge, { type: "journal" }>).hintEn}
                  </div>
                )}
              </div>
            )}

            {challenge.type === "interview" && (
              <div className="space-y-2">
                <Textarea
                  rows={8}
                  placeholder={lang === "ar" ? "اكتب إجابتك هنا..." : "Type your answer here..."}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                />
                <div className="text-xs text-muted-foreground">
                  <div className="font-medium mb-1">{lang === "ar" ? "معايير التقييم:" : "Rubric:"}</div>
                  <ul className="list-disc ms-5 space-y-0.5">
                    {(lang === "ar" ? (challenge as Extract<PublicMiniChallenge, { type: "interview" }>).rubricAr : (challenge as Extract<PublicMiniChallenge, { type: "interview" }>).rubricEn).map(
                      (r) => (
                        <li key={r}>{r}</li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
            )}

            <div className="pt-2">
              <Button
                onClick={onSubmit}
                disabled={
                  busy ||
                  (challenge.type === "mcq" && !mcqChoice) ||
                  (challenge.type === "interview" && answer.trim().length < 10)
                }
              >
                <Sparkles className="h-4 w-4 me-1" />
                {busy
                  ? lang === "ar" ? "جارٍ التقييم..." : "Grading..."
                  : lang === "ar" ? "إرسال للتقييم الفوري" : "Submit for instant grading"}
              </Button>
            </div>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mt-6 space-y-4">
            <div
              className={`p-4 rounded-lg border ${
                result.passed
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-amber-500/40 bg-amber-500/5"
              }`}
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  {result.passed ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  ) : (
                    <XCircle className="h-6 w-6 text-amber-600" />
                  )}
                  <div>
                    <div className="font-semibold">
                      {result.status === "not_graded"
                        ? lang === "ar" ? "لم يُقيَّم التحدي بعد" : "Not graded yet"
                        : result.passed
                        ? lang === "ar" ? "نجحت في التحدي" : "Challenge passed"
                        : lang === "ar" ? "تحتاج للتحسين" : "Needs improvement"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {result.status === "not_graded"
                        ? lang === "ar" ? "لم تُحتسب درجة لهذه المحاولة." : "No score was recorded for this attempt."
                        : `${lang === "ar" ? "الدرجة:" : "Score:"} ${result.score} / ${result.maxScore}`}
                      {result.xpAwarded > 0 && (
                        <span className="ms-2 text-primary font-medium">+{result.xpAwarded} XP</span>
                      )}
                    </div>
                  </div>
                </div>
                <Progress value={result.score} className="h-2 w-40" />
              </div>
              {result.feedback && (
                <p className="text-sm mt-3 whitespace-pre-line">{result.feedback}</p>
              )}
            </div>

            {challenge.type === "mcq" && (
              <Card className="p-3 text-sm">
                <div className="font-medium mb-1">{lang === "ar" ? "شرح:" : "Explanation:"}</div>
                <p>{lang === "ar" ? result.explanationAr : result.explanationEn}</p>
              </Card>
            )}

            {result.strengths.length > 0 && (
              <div>
                <div className="text-sm font-semibold mb-1 text-emerald-600">
                  {lang === "ar" ? "نقاط القوة" : "Strengths"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.strengths.map((s) => (
                    <Badge key={s} variant="outline" className="border-emerald-500/40 text-emerald-600">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {result.weakAreas.length > 0 && (
              <div>
                <div className="text-sm font-semibold mb-1 text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  {lang === "ar" ? "نقاط الضعف" : "Weak areas"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.weakAreas.map((w) => (
                    <Badge key={w} variant="outline" className="border-destructive/40 text-destructive">
                      {w}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button onClick={resetForRetry} variant="outline">
                {lang === "ar" ? "أعد المحاولة" : "Try again"}
              </Button>
              <Link to="/challenges">
                <Button>{lang === "ar" ? "تحدي آخر" : "Another challenge"}</Button>
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
