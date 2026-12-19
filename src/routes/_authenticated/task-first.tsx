import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Inbox, Calculator, Lightbulb, ShieldCheck, CalendarClock, Award } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmbeddedSpreadsheet } from "@/components/EmbeddedSpreadsheet";
import {
  TASK_FIRST_ACCOUNTS,
  evaluateVatCell,
  type ApprovalDecision,
  type JournalLine,
  type TaskStage,
} from "@/lib/task-first-mvp";
import {
  getTaskFirstState,
  requestTaskFirstHint,
  submitTaskFirstExplanation,
  submitTaskFirstStage,
} from "@/lib/task-first-mvp.functions";

export const Route = createFileRoute("/_authenticated/task-first")({
  head: () => ({
    meta: [
      { title: "المهمة أولاً — Task-First | BMK Career Simulation" },
      {
        name: "description",
        content:
          "وحدة تعلم كاملة: مهمة من صندوق الوارد، تنفيذ في ERP وExcel، تصحيح وتشخيص، تلميح سقراطي، مراجعة FSRS، وحالة نقل دون مساعدة.",
      },
    ],
  }),
  component: TaskFirstPage,
});

type StageResult = Awaited<ReturnType<typeof submitTaskFirstStage>>;

const emptyLines = (): JournalLine[] => [
  { account: "", debit: 0, credit: 0 },
  { account: "", debit: 0, credit: 0 },
  { account: "", debit: 0, credit: 0 },
];

function TaskFirstPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const queryClient = useQueryClient();
  const fetchState = useServerFn(getTaskFirstState);
  const submitStage = useServerFn(submitTaskFirstStage);
  const requestHint = useServerFn(requestTaskFirstHint);
  const submitExplanation = useServerFn(submitTaskFirstExplanation);

  const {
    data: state,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["task-first-state"],
    queryFn: () => fetchState(),
  });

  const [stage, setStage] = useState<TaskStage>("guided");
  const [stageTouched, setStageTouched] = useState(false);
  const [lines, setLines] = useState<JournalLine[]>(emptyLines());
  const [sheet, setSheet] = useState<Record<string, string>>({});
  const [approval, setApproval] = useState<ApprovalDecision | null>(null);
  const [result, setResult] = useState<StageResult | null>(null);
  const [hints, setHints] = useState<Array<{ level: number; text: string; aiUsed: boolean }>>([]);
  const [explanation, setExplanation] = useState("");
  const [explanationResult, setExplanationResult] = useState<{
    score: number;
    passed: boolean;
    missing: string[];
  } | null>(null);
  const [error, setError] = useState("");

  const stageInitialized = useRef(false);
  useEffect(() => {
    // Auto-advance only on first load. An in-session guided pass must keep
    // its result and Continue button; flipping stage here would carry the
    // guided journal/sheet into the unaided case (prefilled answers and a
    // stale sheet graded against the transfer case).
    if (!state || stageTouched || stageInitialized.current) return;
    stageInitialized.current = true;
    if (state.reviewDue && state.transfer.passed) setStage("review");
    else if (state.guided.passed && !state.transfer.passed) setStage("transfer");
  }, [state, stageTouched]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["task-first-state"] });

  const stageMutation = useMutation({
    mutationFn: () => submitStage({ data: { stage, lines, sheet, approval: approval as ApprovalDecision } }),
    onSuccess: async (r) => {
      setResult(r);
      setError("");
      await invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });

  const hintMutation = useMutation({
    mutationFn: () => requestHint({ data: { lang } }),
    onSuccess: (h) => {
      setHints((prev) => [...prev, h]);
      setError("");
      void invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });

  const explanationMutation = useMutation({
    mutationFn: () => submitExplanation({ data: { text: explanation } }),
    onSuccess: (r) => {
      setExplanationResult(r);
      setError("");
      void invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });

  if (isPending) {
    return (
      <div className="container mx-auto max-w-5xl p-6" role="status">
        {t("جارٍ تحميل مهمتك…", "Loading your task…")}
      </div>
    );
  }
  if (isError || !state) {
    return (
      <div className="container mx-auto max-w-5xl p-6 space-y-3" role="alert">
        <p>{t("تعذّر تحميل الوحدة.", "Could not load the unit.")}</p>
        <Button variant="outline" onClick={() => refetch()}>
          {t("إعادة المحاولة", "Retry")}
        </Button>
      </div>
    );
  }

  const invoice = state.cases[stage];
  const stageLabel: Record<TaskStage, string> = {
    guided: t("المهمة الموجهة", "Guided task"),
    transfer: t("حالة النقل دون مساعدة", "Unaided transfer case"),
    review: t("مراجعة FSRS المستحقة", "Due FSRS review"),
  };
  // Evidence panel must not lag the just-graded result (stale 85 after 100
  // while the state query refetches): show the best of server state + result.
  const guidedBest = Math.max(state.guided.best, result?.stage === "guided" ? result.score : 0);
  const transferBest = Math.max(state.transfer.best, result?.stage === "transfer" ? result.score : 0);
  const guidedPassed = state.guided.passed || (result?.stage === "guided" && result.passed);
  const canTransfer = guidedPassed;
  const transferPassed = state.transfer.passed || (result?.stage === "transfer" && result.passed);
  const dueDate = state.fsrs
    ? new Date(state.fsrs.dueAt).toLocaleDateString(ar ? "ar-AE" : "en-GB", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const chooseStage = (s: TaskStage) => {
    setStage(s);
    setStageTouched(true);
    setLines(emptyLines());
    setSheet({});
    setApproval(null);
    setResult(null);
    setError("");
  };

  return (
    <div className="container mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {t("المهمة أولاً: فاتورة مورد وضريبة قيمة مضافة", "Task-first: supplier invoice and VAT")}
        </h1>
        <p className="text-muted-foreground">
          {t(
            "وحدة كاملة في دولة الإمارات: مهمة من صندوق الوارد، تنفيذ في نظام ERP وجدول Excel، تصحيح حتمي وتشخيص لسبب الخطأ، تلميح سقراطي متدرج، ثم حالة نقل جديدة دون مساعدة ومراجعة مجدولة بمنهج FSRS.",
            "One complete UAE unit: an inbox task, ERP and Excel execution, deterministic correction with error diagnosis, a Socratic hint ladder, then a new unaided transfer case and FSRS-scheduled review.",
          )}
        </p>
        <div className="flex flex-wrap gap-2" aria-label={t("المهارات", "Skills")}>
          {state.skills.map((s) => (
            <Badge key={s} variant="outline">
              <span dir="ltr">{s}</span>
            </Badge>
          ))}
        </div>
      </header>

      <nav className="flex flex-wrap gap-2" aria-label={t("مراحل الوحدة", "Unit stages")}>
        {(["guided", "transfer", "review"] as TaskStage[]).map((s) => {
          const disabled =
            (s === "transfer" && !canTransfer) || (s === "review" && !state.reviewDue);
          return (
            <Button
              key={s}
              variant={stage === s ? "default" : "outline"}
              className="min-h-11"
              disabled={disabled}
              aria-pressed={stage === s}
              onClick={() => chooseStage(s)}
            >
              {stageLabel[s]}
              {state[s].passed ? " ✓" : ""}
            </Button>
          );
        })}
      </nav>

      <Card className="space-y-3 p-4 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Inbox className="h-5 w-5" aria-hidden />
          {t("صندوق الوارد — طلب من مديرك", "Inbox — a request from your manager")}
        </h2>
        <p>
          {t(
            `وصلت فاتورة المورد ${invoice.supplier.ar} رقم ${invoice.invoiceRef} عن ${invoice.goods.ar} بصافي `,
            `Supplier invoice ${invoice.invoiceRef} from ${invoice.supplier.en} for ${invoice.goods.en} arrived, net `,
          )}
          <strong dir="ltr">AED {invoice.net.toLocaleString("en-US")}</strong>
          {t(
            ` قبل ضريبة القيمة المضافة بنسبة ${invoice.vatRatePercent}%. ${invoice.matchNote.ar} رحّل القيد، واحسب الضريبة بصيغة في الجدول، وحدّد مسار الاعتماد الصحيح.`,
            ` before ${invoice.vatRatePercent}% VAT. ${invoice.matchNote.en} Post the journal, compute VAT with a sheet formula, and choose the correct approval route.`,
          )}
        </p>
        <p className="text-sm text-muted-foreground">
          {t(
            "المصدر: الهيئة الاتحادية للضرائب، النسبة الأساسية لضريبة القيمة المضافة في الإمارات 5%. اعتماد الخبير المختص للقواعد ما زال معلقاً على مستوى المنصة.",
            "Source: UAE Federal Tax Authority, standard VAT rate 5%. Subject-matter-expert sign-off remains pending platform-wide.",
          )}
        </p>
        {stage !== "guided" && (
          <p className="flex items-center gap-2 text-sm font-medium">
            <ShieldCheck className="h-4 w-4" aria-hidden />
            {t(
              "هذه المرحلة دون مساعدة: لا تلميحات، لقياس انتقال المهارة فعلياً.",
              "This stage is unaided: no hints, so skill transfer is measured honestly.",
            )}
          </p>
        )}
      </Card>

      <Card className="space-y-4 p-4 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Calculator className="h-5 w-5" aria-hidden />
          {t("التنفيذ في نظام ERP — قيد الفاتورة", "ERP execution — invoice journal")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-start">
                <th className="p-2 text-start">{t("الحساب", "Account")}</th>
                <th className="p-2 text-start">{t("مدين (درهم)", "Debit (AED)")}</th>
                <th className="p-2 text-start">{t("دائن (درهم)", "Credit (AED)")}</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, i) => (
                <tr key={i}>
                  <td className="p-2">
                    <label className="sr-only" htmlFor={`account-${i}`}>
                      {t(`حساب السطر ${i + 1}`, `Line ${i + 1} account`)}
                    </label>
                    <select
                      id={`account-${i}`}
                      className="min-h-11 w-full rounded border bg-background px-2"
                      value={line.account}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((l, j) => (j === i ? { ...l, account: e.target.value } : l)),
                        )
                      }
                    >
                      <option value="">{t("اختر الحساب", "Select account")}</option>
                      {TASK_FIRST_ACCOUNTS.map((a) => (
                        <option key={a.code} value={a.code}>
                          {a.code} — {ar ? a.label.ar : a.label.en}
                        </option>
                      ))}
                    </select>
                  </td>
                  {(["debit", "credit"] as const).map((side) => (
                    <td key={side} className="p-2">
                      <label className="sr-only" htmlFor={`${side}-${i}`}>
                        {t(
                          `${side === "debit" ? "مدين" : "دائن"} السطر ${i + 1}`,
                          `Line ${i + 1} ${side}`,
                        )}
                      </label>
                      <input
                        id={`${side}-${i}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        dir="ltr"
                        className="min-h-11 w-full rounded border bg-background px-2"
                        value={line[side] || ""}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((l, j) =>
                              j === i ? { ...l, [side]: Number(e.target.value) || 0 } : l,
                            ),
                          )
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="font-semibold">
          {t("التنفيذ في Excel — ضريبة القيمة المضافة بصيغة", "Excel execution — VAT by formula")}
        </h3>
        <EmbeddedSpreadsheet
          key={stage}
          ar={ar}
          starter={{
            A2: ar ? "الصافي" : "Net",
            B2: String(invoice.net),
            A3: ar ? "الضريبة" : "VAT",
          }}
          targetRef="B3"
          formulaPattern={stage === "guided" ? "=B2*5%" : ar ? "صيغة تحسب الضريبة من الصافي" : "a formula computing VAT from the net"}
          videoTitle={t("وحدة المهمة أولاً", "Task-first unit")}
          onChange={setSheet}
          onVerify={async (grid) => {
            setSheet(grid);
            const cell = evaluateVatCell(grid, "B3", "B2");
            const expected = Math.round(invoice.net * (invoice.vatRatePercent / 100) * 100) / 100;
            const ok =
              cell.hasFormula && cell.value !== null && Math.abs(cell.value - expected) <= 0.01;
            return {
              ok,
              ar: ok
                ? "الصيغة صحيحة وقابلة للتدقيق. أكمل القيد ومسار الاعتماد ثم سلّم المهمة للتصحيح الخادمي."
                : "راجع الخلية B3: المطلوب صيغة تحسب الضريبة من الصافي في B2، لا رقم ثابت.",
              en: ok
                ? "The formula is correct and auditable. Finish the journal and approval route, then submit for server grading."
                : "Check cell B3: a formula computing VAT from the net in B2 is required, not a typed constant.",
              hintAr: "الضريبة تُحسب على الصافي.",
              hintEn: "VAT is computed on the net amount.",
            };
          }}
        />

        <fieldset className="space-y-2">
          <legend className="font-semibold">
            {t("مسار الاعتماد بعد الترحيل", "Approval route after posting")}
          </legend>
          {(
            [
              [
                "route_to_manager",
                t("توجيهها إلى المدير لاعتماد الدفع", "Route to the manager to approve payment"),
              ],
              [
                "approve_own_payment",
                t("اعتماد الدفع بنفسي فوراً", "Approve payment myself immediately"),
              ],
              [
                "reject_invoice",
                t(
                  "رفض الفاتورة وإعادتها للمورد",
                  "Reject the invoice and return it to the supplier",
                ),
              ],
            ] as Array<[ApprovalDecision, string]>
          ).map(([value, label]) => (
            <label key={value} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name="approval"
                value={value}
                checked={approval === value}
                onChange={() => setApproval(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>

        {stage === "guided" && (
          <div className="space-y-2">
            <Button
              variant="outline"
              className="min-h-11"
              disabled={hintMutation.isPending || state.hintsUsed + hints.length >= 4}
              onClick={() => hintMutation.mutate()}
            >
              <Lightbulb className="me-2 h-4 w-4" aria-hidden />
              {t(
                `اطلب تلميحاً سقراطياً (${state.hintsUsed}/4 مستخدمة)`,
                `Request a Socratic hint (${state.hintsUsed}/4 used)`,
              )}
            </Button>
            <div aria-live="polite" className="space-y-2">
              {hints.map((h) => (
                <p key={h.level} className="rounded border p-3 text-sm">
                  <strong>{t(`تلميح ${h.level}`, `Hint ${h.level}`)}</strong>
                  {h.aiUsed
                    ? t(
                        " — بصياغة مساعدك الذكي المقيدة",
                        " — constrained rephrase by your smart assistant",
                      )
                    : t(
                        " — تلميح معتمد (الذكاء غير متاح حالياً)",
                        " — approved hint (AI currently unavailable)",
                      )}
                  <br />
                  {h.text}
                </p>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button
          className="min-h-11"
          disabled={stageMutation.isPending || !approval}
          onClick={() => stageMutation.mutate()}
        >
          {t("صحّح الإجابة وسلّم المهمة", "Grade and submit the task")}
        </Button>

        {result && result.stage === stage && (
          <div aria-live="polite" className="space-y-3 rounded border p-4">
            <p className="font-semibold">
              {t(`النتيجة: ${result.score}/100`, `Score: ${result.score}/100`)}
              {" — "}
              {result.passed
                ? t("أنجزتَ المهمة بنجاح.", "Task completed successfully.")
                : t(
                    "لم تكتمل بعد. راجع التشخيص ثم أعد المحاولة.",
                    "Not yet complete. Review the diagnosis and retry.",
                  )}
            </p>
            <ul className="space-y-1 text-sm">
              {result.checks.map((c) => (
                <li key={c.id}>
                  {c.passed ? "✓" : "✗"} {ar ? c.label.ar : c.label.en}
                </li>
              ))}
            </ul>
            {result.diagnoses.map((d) => (
              <p key={d.code} className="text-sm">
                <strong>{t("تشخيص الخطأ:", "Error diagnosis:")}</strong>{" "}
                {ar ? d.text.ar : d.text.en}
              </p>
            ))}
            {result.passed && stage === "guided" && (
              <Button className="min-h-11" onClick={() => chooseStage("transfer")}>
                {t("انتقل إلى حالة النقل دون مساعدة", "Continue to the unaided transfer case")}
              </Button>
            )}
          </div>
        )}
      </Card>

      {transferPassed && (
        <Card className="space-y-3 p-4 sm:p-6">
          <h2 className="text-lg font-semibold">
            {t("التفسير المهني", "Professional explanation")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t(
              "اشرح لمديرك في فقرة قصيرة: لماذا لا تُعد الضريبة تكلفة؟ وبأي مبلغ يُسجَّل الدائن؟ ولماذا لا تعتمد الدفع بنفسك؟",
              "Explain to your manager in a short paragraph: why is VAT not a cost, at what amount is the payable recorded, and why do you not approve payment yourself?",
            )}
          </p>
          <label className="sr-only" htmlFor="explanation">
            {t("تفسيرك المهني", "Your professional explanation")}
          </label>
          <textarea
            id="explanation"
            className="min-h-32 w-full rounded border bg-background p-3"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
          />
          <Button
            className="min-h-11"
            disabled={explanationMutation.isPending || explanation.trim().length < 20}
            onClick={() => explanationMutation.mutate()}
          >
            {t("سلّم التفسير", "Submit explanation")}
          </Button>
          {(explanationResult || state.explanation) && (
            <p aria-live="polite" className="text-sm">
              {t(
                `درجة التفسير: ${(explanationResult ?? state.explanation)?.score}/100`,
                `Explanation score: ${(explanationResult ?? state.explanation)?.score}/100`,
              )}
              {(explanationResult ?? state.explanation)?.passed
                ? t(" — مكتمل.", " — complete.")
                : t(
                    " — أضف المفاهيم الناقصة ثم أعد التسليم.",
                    " — add the missing concepts and resubmit.",
                  )}
            </p>
          )}
        </Card>
      )}

      <Card className="space-y-3 p-4 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Award className="h-5 w-5" aria-hidden />
          {t("دليل الكفاءة والمراجعة المجدولة", "Competency evidence and scheduled review")}
        </h2>
        <ul className="space-y-1 text-sm">
          <li>
            {t("المهمة الموجهة:", "Guided task:")} {guidedBest}/100
            {guidedPassed ? t(" — ناجحة", " — passed") : ""}
          </li>
          <li>
            {t("حالة النقل دون مساعدة:", "Unaided transfer:")} {transferBest}/100
            {transferPassed ? t(" — ناجحة", " — passed") : ""}
          </li>
          <li>
            {t("التلميحات المستخدمة:", "Hints used:")} {state.hintsUsed}/4
          </li>
          <li>
            {t("سجلات الأدلة المحفوظة:", "Evidence records saved:")} {state.evidenceCount}
          </li>
        </ul>
        {state.fsrs && dueDate && (
          <p className="flex items-center gap-2 text-sm">
            <CalendarClock className="h-4 w-4" aria-hidden />
            {state.reviewDue
              ? t("مراجعة FSRS مستحقة الآن.", "Your FSRS review is due now.")
              : t(
                  `المراجعة التالية بمنهج FSRS في ${dueDate} (بعد ${Math.max(1, Math.ceil((new Date(state.fsrs.dueAt).getTime() - Date.now()) / 86_400_000))} يوم).`,
                  `Next FSRS review on ${dueDate} (in ${Math.max(1, Math.ceil((new Date(state.fsrs.dueAt).getTime() - Date.now()) / 86_400_000))} days).`,
                )}
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          {t(
            "الأدلة محفوظة في سجل تدريبك وقابلة للمراجعة؛ هذه الوحدة تدريب موثق، لا اعتماد مهني خارجي.",
            "Evidence is saved in your training record for review; this unit is documented training, not external professional accreditation.",
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="min-h-11">
            <Link to="/my-progress">{t("تقدمي ومهاراتي", "My progress and skills")}</Link>
          </Button>
          <Button asChild variant="outline" className="min-h-11">
            <Link to="/journey">{t("العودة إلى الرحلة", "Back to the journey")}</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
