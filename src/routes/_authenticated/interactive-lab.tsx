import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import {
  Brain,
  GitBranch,
  PlayCircle,
  Mic,
  Users,
  BarChart3,
  Download,
  WifiOff,
  ShieldCheck,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mergeOfflineQueue, type QueuedAttempt } from "@/lib/interactive-learning";
import {
  getInteractiveLabState,
  submitAdaptiveAnswer,
  submitCheckpointAnswers,
  submitScenarioPath,
  submitVoiceExplanation,
  submitWorkflowRun,
} from "@/lib/interactive-learning.functions";

export const Route = createFileRoute("/_authenticated/interactive-lab")({
  head: () => ({
    meta: [
      { title: "مختبر التعلم التفاعلي — Interactive Learning Lab | BMK" },
      {
        name: "description",
        content:
          "تدريب تكيفي وسيناريو متفرع ونقاط تحقق فيديو وتفسير صوتي وتعاون بأدوار، بتصحيح حتمي ودليل كفاءة.",
      },
    ],
  }),
  component: InteractiveLabPage,
});

type Tab = "adaptive" | "branching" | "video" | "voice" | "collaboration" | "analytics";
const QUEUE_KEY = "bmk.interactive.offlineQueue.v1";

function InteractiveLabPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const pick = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  const queryClient = useQueryClient();
  const fetchState = useServerFn(getInteractiveLabState);
  const submitAdaptive = useServerFn(submitAdaptiveAnswer);
  const submitScenario = useServerFn(submitScenarioPath);
  const submitCheckpoints = useServerFn(submitCheckpointAnswers);
  const submitVoice = useServerFn(submitVoiceExplanation);
  const submitWorkflow = useServerFn(submitWorkflowRun);

  const {
    data: state,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["interactive-lab-state"],
    queryFn: () => fetchState(),
  });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["interactive-lab-state"] });

  const [tab, setTab] = useState<Tab>("adaptive");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [online, setOnline] = useState(true);
  const [queue, setQueue] = useState<QueuedAttempt[]>([]);

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    try {
      setQueue(JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "[]") as QueuedAttempt[]);
    } catch {
      /* ignore */
    }
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const queueAttempt = (kind: string, payload: Record<string, unknown>) => {
    const item: QueuedAttempt = {
      clientId: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      kind,
      payload,
      queuedAt: new Date().toISOString(),
    };
    setQueue((prev) => {
      const next = mergeOfflineQueue(prev, [item]);
      try {
        localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
    setMessage(
      t(
        "أنت دون اتصال: حُفظت المحاولة محلياً وستُرسل عند عودة الاتصال. لا تُحتسب دليلاً قبل وصولها إلى الخادم.",
        "You are offline: the attempt is saved locally and will be sent when you reconnect. It is not evidence until it reaches the server.",
      ),
    );
  };

  const guard = async (
    kind: string,
    payload: Record<string, unknown>,
    run: () => Promise<void>,
  ) => {
    setError("");
    if (!navigator.onLine) {
      queueAttempt(kind, payload);
      return;
    }
    try {
      await run();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("تعذر الإرسال.", "Submission failed."));
    }
  };

  // Adaptive
  const [adaptiveIndex, setAdaptiveIndex] = useState(0);
  const [adaptiveResult, setAdaptiveResult] = useState<string>("");
  const adaptiveMutation = useMutation({
    mutationFn: (v: { itemId: string; optionIndex: number }) => submitAdaptive({ data: v }),
    onSuccess: (r) => {
      setAdaptiveResult(
        `${r.correct ? t("إجابة صحيحة", "Correct") : t("إجابة غير صحيحة", "Incorrect")} — ${pick(r.explanation)}`,
      );
      void invalidate();
    },
  });

  // Branching
  const [path, setPath] = useState<string[]>([]);
  const [scenarioResult, setScenarioResult] = useState<string>("");
  type ScenarioNodePublic = NonNullable<typeof state>["scenario"][number];
  let currentNode: ScenarioNodePublic | null = null;
  if (state) {
    let cur: ScenarioNodePublic | undefined = state.scenario[0];
    for (const id of path) {
      const choice: ScenarioNodePublic["choices"][number] | undefined = cur?.choices.find(
        (c) => c.id === id,
      );
      cur = choice?.nextNodeId ? state.scenario.find((n) => n.id === choice.nextNodeId) : undefined;
    }
    currentNode = cur ?? null;
  }
  const scenarioMutation = useMutation({
    mutationFn: (choiceIds: string[]) => submitScenario({ data: { choiceIds } }),
    onSuccess: (r) => {
      setScenarioResult(
        `${t("النتيجة", "Score")}: ${r.score}/100 · ${t("النقد", "Cash")}: ${r.state.cash.toLocaleString()} · ${t("الثقة", "Trust")}: ${r.state.trust} · ${t("المخاطر", "Risk")}: ${r.state.risk}`,
      );
      void invalidate();
    },
  });

  // Video checkpoints (native player; honest until a published video exists)
  const [position, setPosition] = useState(0);
  const [checkpointAnswers, setCheckpointAnswers] = useState<Record<string, number>>({});
  const [checkpointResult, setCheckpointResult] = useState("");
  const checkpointMutation = useMutation({
    mutationFn: () =>
      submitCheckpoints({
        data: {
          answers: Object.entries(checkpointAnswers).map(([checkpointId, optionIndex]) => ({
            checkpointId,
            optionIndex,
          })),
        },
      }),
    onSuccess: (r) => {
      setCheckpointResult(
        `${t("النتيجة", "Score")}: ${r.score}/100 — ${r.results.map((x) => `${x.checkpointId}: ${x.correct ? "✓" : "✗"} ${pick(x.explanation)}`).join(" · ")}`,
      );
      void invalidate();
    },
  });

  // Voice / typed explanation
  const [explanation, setExplanation] = useState("");
  const [inputMode, setInputMode] = useState<"voice" | "typed">("typed");
  const [listening, setListening] = useState(false);
  const [voiceResult, setVoiceResult] = useState("");
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const voiceMutation = useMutation({
    mutationFn: () => submitVoice({ data: { text: explanation, inputMode } }),
    onSuccess: (r) => {
      setVoiceResult(
        `${t("النتيجة", "Score")}: ${r.score}/100 · ${t("غطيت", "Covered")}: ${r.covered.map(pick).join("، ") || "—"} · ${t("ينقص", "Missing")}: ${r.missing.map(pick).join("، ") || "—"}`,
      );
      void invalidate();
    },
  });

  const startVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: unknown;
    };
    const Ctor = w.SpeechRecognition ?? (w.webkitSpeechRecognition as typeof w.SpeechRecognition);
    if (!Ctor) {
      setError(
        t(
          "التعرف الصوتي غير متاح في هذا المتصفح؛ اكتب تفسيرك نصاً، وهو بديل كامل.",
          "Speech recognition is unavailable in this browser; type your explanation instead — a full alternative.",
        ),
      );
      return;
    }
    const rec = new Ctor();
    rec.lang = ar ? "ar-AE" : "en-US";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join(" ");
      setExplanation((prev) => `${prev} ${text}`.trim());
      setInputMode("voice");
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  // Collaboration maker/checker/approver (role rotation rehearsal)
  const [actors, setActors] = useState({
    maker: "learner-a",
    checker: "learner-b",
    approver: "learner-c",
  });
  const [workflowResult, setWorkflowResult] = useState("");
  const workflowMutation = useMutation({
    mutationFn: () =>
      submitWorkflow({
        data: {
          actions: [
            { role: "maker" as const, actorId: actors.maker, action: "prepare" as const },
            { role: "checker" as const, actorId: actors.checker, action: "check" as const },
            { role: "approver" as const, actorId: actors.approver, action: "approve" as const },
          ],
        },
      }),
    onSuccess: (r) => {
      setWorkflowResult(
        r.violations.length === 0
          ? `${t("اكتملت السلسلة بفصل واجبات سليم", "Chain completed with sound segregation")} · ${r.score}/100`
          : `${t("انتهاكات فصل الواجبات", "Segregation violations")}: ${r.violations.join(", ")} · ${r.score}/100`,
      );
      void invalidate();
    },
  });

  // Replay offline-queued attempts once back online; until the server
  // accepts them they are not evidence (mastery must not count them).
  const replayingRef = useRef(false);
  useEffect(() => {
    if (!online || queue.length === 0 || replayingRef.current) return;
    replayingRef.current = true;
    void (async () => {
      const remaining: QueuedAttempt[] = [];
      for (const item of queue) {
        try {
          if (item.kind === "adaptive") {
            await adaptiveMutation.mutateAsync(item.payload as { itemId: string; optionIndex: number });
          } else if (item.kind === "branching") {
            await scenarioMutation.mutateAsync((item.payload as { choiceIds: string[] }).choiceIds);
          } else if (item.kind === "video") {
            const answers = (item.payload as { answers: Record<string, number> }).answers ?? {};
            await submitCheckpoints({
              data: { answers: Object.entries(answers).map(([checkpointId, optionIndex]) => ({ checkpointId, optionIndex })) },
            });
          } else if (item.kind === "voice") {
            await submitVoice({ data: item.payload as { text: string; inputMode: "voice" | "typed" } });
          } else if (item.kind === "collaboration") {
            const a = (item.payload as { actors: { maker: string; checker: string; approver: string } }).actors;
            await submitWorkflow({
              data: { actions: [
                { role: "maker" as const, actorId: a.maker, action: "prepare" as const },
                { role: "checker" as const, actorId: a.checker, action: "check" as const },
                { role: "approver" as const, actorId: a.approver, action: "approve" as const },
              ] },
            });
          }
        } catch {
          remaining.push(item);
        }
      }
      setQueue(remaining);
      try { localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining)); } catch { /* ignore */ }
      if (remaining.length < queue.length) void invalidate();
      replayingRef.current = false;
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, queue]);

  const downloadXapi = () => {
    const blob = new Blob([state?.xapiExportJson ?? "[]"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bmk-xapi-statements.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: Tab; icon: typeof Brain; label: string }[] = [
    { id: "adaptive", icon: Brain, label: t("تدريب تكيفي", "Adaptive") },
    { id: "branching", icon: GitBranch, label: t("سيناريو متفرع", "Branching") },
    { id: "video", icon: PlayCircle, label: t("فيديو تفاعلي", "Interactive video") },
    { id: "voice", icon: Mic, label: t("تفسير صوتي", "Voice explanation") },
    { id: "collaboration", icon: Users, label: t("تعاون بأدوار", "Role collaboration") },
    { id: "analytics", icon: BarChart3, label: t("الإتقان وxAPI", "Mastery & xAPI") },
  ];

  const item = state?.adaptiveItems[adaptiveIndex % Math.max(1, state.adaptiveItems.length)];

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <header className="mb-6">
        <Badge variant="outline" className="mb-3">
          <ShieldCheck className="w-3.5 h-3.5 me-1" />
          {t(
            "تصحيح حتمي خادمي — الذكاء لا يمنح الدرجة",
            "Deterministic server grading — AI never awards the score",
          )}
        </Badge>
        <h1 className="font-display text-3xl md:text-4xl">
          {t("مختبر التعلم التفاعلي الذكي", "Smart Interactive Learning Lab")}
        </h1>
        <p className="mt-2 text-muted-foreground max-w-3xl">
          {t(
            "المهمة أولاً، والقراءة داخل المهمة: تدريب يتكيف مع إتقانك، وسيناريو بعواقب مستمرة، ونقاط تحقق أثناء الفيديو، وتفسير صوتي، وتعاون بفصل واجبات — وكل محاولة دليل كفاءة موثق.",
            "Task first, reading inside the task: practice that adapts to your mastery, a scenario with lasting consequences, in-video checkpoints, voice explanation, and segregated role collaboration — every attempt is documented competency evidence.",
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/task-first" className="text-sm text-gold underline underline-offset-4">
            {t(
              "وحدة المهمة أولاً الكاملة (ERP + Excel + FSRS)",
              "Complete task-first unit (ERP + Excel + FSRS)",
            )}
          </Link>
          {!online && (
            <span role="status" className="inline-flex items-center gap-1 text-sm text-amber-600">
              <WifiOff className="w-4 h-4" /> {t("دون اتصال", "Offline")}
            </span>
          )}
          {queue.length > 0 && (
            <span role="status" className="text-sm text-muted-foreground">
              {t(
                `محاولات محفوظة محلياً بانتظار الإرسال: ${queue.length}`,
                `Attempts saved locally awaiting sending: ${queue.length}`,
              )}
            </span>
          )}
        </div>
        {state?.next && (
          <p className="mt-3 text-sm" role="status">
            {t("النشاط التالي المقترح من محرك التعلم", "Next activity from the learning engine")}:{" "}
            <strong>{state.next.kind}</strong> ({state.next.reason})
            {state.next.kind === "task_first" && (
              <>
                {" "}
                <a className="font-semibold text-gold underline" href="/task-first">
                  {t("افتح مراجعة FSRS المستحقة", "Open the due FSRS review")}
                </a>
              </>
            )}
          </p>
        )}
      </header>

      <div
        role="tablist"
        aria-label={t("أدوات التعلم", "Learning tools")}
        className="flex flex-wrap gap-2 mb-6"
      >
        {tabs.map(({ id, icon: Icon, label }) => (
          <Button
            key={id}
            role="tab"
            aria-selected={tab === id}
            variant={tab === id ? "default" : "outline"}
            onClick={() => setTab(id)}
          >
            <Icon className="w-4 h-4 me-1" /> {label}
          </Button>
        ))}
      </div>

      <div aria-live="polite" className="space-y-2 mb-4">
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      {isPending && <p role="status">{t("جارٍ التحميل…", "Loading…")}</p>}
      {isError && (
        <p role="alert">
          {t("تعذر تحميل المختبر.", "Could not load the lab.")}{" "}
          <Button variant="outline" onClick={() => refetch()}>
            {t("إعادة المحاولة", "Retry")}
          </Button>
        </p>
      )}

      {state && tab === "adaptive" && item && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold">
            {t("سؤال يتكيف مع مستواك", "A question matched to your level")}
          </h2>
          <p>{pick(item.question)}</p>
          <div className="grid gap-2">
            {item.options.map((option, i) => (
              <Button
                key={i}
                variant="outline"
                className="justify-start h-auto py-3 whitespace-normal text-start"
                disabled={adaptiveMutation.isPending}
                onClick={() =>
                  void guard("adaptive", { itemId: item.id, optionIndex: i }, async () => {
                    await adaptiveMutation.mutateAsync({ itemId: item.id, optionIndex: i });
                  })
                }
              >
                {pick(option)}
              </Button>
            ))}
          </div>
          {adaptiveResult && <p role="status">{adaptiveResult}</p>}
          <Button
            variant="ghost"
            onClick={() => {
              setAdaptiveIndex((v) => v + 1);
              setAdaptiveResult("");
            }}
          >
            {t("السؤال التالي", "Next question")}
          </Button>
        </Card>
      )}

      {state && tab === "branching" && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold">
            {t(
              "ضغط إقفال الشهر — قرارات بعواقب",
              "Month-end pressure — decisions with consequences",
            )}
          </h2>
          {currentNode ? (
            <>
              <p>{pick(currentNode.prompt)}</p>
              <div className="grid gap-2">
                {currentNode.choices.map((choice) => (
                  <Button
                    key={choice.id}
                    variant="outline"
                    className="justify-start h-auto py-3 whitespace-normal text-start"
                    onClick={() => {
                      const nextPath = [...path, choice.id];
                      setPath(nextPath);
                      if (!choice.nextNodeId) {
                        void guard("branching", { choiceIds: nextPath }, async () => {
                          await scenarioMutation.mutateAsync(nextPath);
                        });
                      }
                    }}
                  >
                    {pick(choice.label)}
                  </Button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p role="status">{scenarioResult || t("انتهى السيناريو.", "Scenario finished.")}</p>
              <Button
                variant="ghost"
                onClick={() => {
                  setPath([]);
                  setScenarioResult("");
                }}
              >
                {t("إعادة السيناريو", "Restart scenario")}
              </Button>
            </>
          )}
        </Card>
      )}

      {state && tab === "video" && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold">
            {t("نقاط تحقق أثناء المشاهدة — FB60", "In-video checkpoints — FB60")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t(
              "مشغل أصلي بنقاط توقف واسترجاع. الفيديو التعليمي المنشور ما زال صفراً، لذلك تتدرب هنا على نقاط التحقق بنص الدرس حتى نشر الفيديو؛ لا ندّعي وجود فيديو منشور.",
              "A native player with pause-and-retrieve checkpoints. Published educational video is still zero, so you rehearse the checkpoints with the lesson transcript until video is published; we do not claim a published video exists.",
            )}
          </p>
          <label className="block text-sm">
            {t(
              `موضع التشغيل التجريبي: ${position} ثانية`,
              `Rehearsal playback position: ${position}s`,
            )}
            <input
              type="range"
              min={0}
              max={210}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              className="w-full"
              aria-label={t("موضع التشغيل", "Playback position")}
            />
          </label>
          {state.checkpoints
            .filter((cp) => cp.atSeconds <= position)
            .map((cp) => (
              <fieldset key={cp.id} className="space-y-2 border rounded-lg p-4">
                <legend className="px-1 font-medium">{pick(cp.question)}</legend>
                {cp.options.map((option, i) => (
                  <label key={i} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={cp.id}
                      checked={checkpointAnswers[cp.id] === i}
                      onChange={() => setCheckpointAnswers((prev) => ({ ...prev, [cp.id]: i }))}
                    />
                    {pick(option)}
                  </label>
                ))}
              </fieldset>
            ))}
          <Button
            disabled={
              Object.keys(checkpointAnswers).length < state.checkpoints.length ||
              checkpointMutation.isPending
            }
            onClick={() =>
              void guard("video", { answers: checkpointAnswers }, async () => {
                await checkpointMutation.mutateAsync();
              })
            }
          >
            {t("إرسال نقاط التحقق للتصحيح", "Submit checkpoints for grading")}
          </Button>
          {checkpointResult && <p role="status">{checkpointResult}</p>}
        </Card>
      )}

      {state && tab === "voice" && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold">
            {t(
              "اشرح قرارك المهني بصوتك أو كتابة",
              "Explain your professional decision by voice or in writing",
            )}
          </h2>
          <p>
            {t(
              "اشرح لمديرك كيف أغلقت الشهر: المستند والدليل، الاستحقاق والفترة، الرقابة وفصل الواجبات، والأثر المالي. التعرف الصوتي اختياري وقد يعالج الصوت لدى مزود المتصفح؛ الكتابة بديل كامل ولا تسجل المنصة صوتك.",
              "Explain to your manager how you closed the month: document and evidence, accrual and period, control and segregation, and financial effect. Speech recognition is optional and may be processed by your browser provider; typing is a full alternative and the platform does not record your voice.",
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={listening ? () => recognitionRef.current?.stop() : startVoice}
            >
              <Mic className="w-4 h-4 me-1" />
              {listening
                ? t("إيقاف الاستماع", "Stop listening")
                : t("بدء الإملاء الصوتي", "Start voice dictation")}
            </Button>
          </div>
          <label className="block">
            <span className="text-sm">
              {t(
                "نص التفسير (قابل للتحرير قبل الإرسال)",
                "Explanation text (editable before sending)",
              )}
            </span>
            <textarea
              value={explanation}
              onChange={(e) => {
                setExplanation(e.target.value);
                setInputMode("typed");
              }}
              rows={6}
              className="w-full border rounded-lg p-3 bg-background"
            />
          </label>
          <Button
            disabled={explanation.trim().length < 20 || voiceMutation.isPending}
            onClick={() =>
              void guard("voice", { text: explanation, inputMode }, async () => {
                await voiceMutation.mutateAsync();
              })
            }
          >
            {t("إرسال التفسير للتصحيح", "Submit explanation for grading")}
          </Button>
          {voiceResult && <p role="status">{voiceResult}</p>}
        </Card>
      )}

      {state && tab === "collaboration" && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold">
            {t(
              "إعداد ومراجعة واعتماد — لا يكمل شخص واحد السلسلة",
              "Maker, checker, approver — one person cannot complete the chain",
            )}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t(
              "تمرين أدوار متناوبة لفريق من ثلاثة. جرّب وضع الاسم نفسه في دورين لترى رفض فصل الواجبات. التعاون اللحظي بين حسابات حقيقية يأتي مع الأفواج المؤسسية.",
              "A rotating-role rehearsal for a team of three. Try the same name in two roles to see segregation of duties refuse it. Live collaboration between real accounts arrives with institutional cohorts.",
            )}
          </p>
          {(["maker", "checker", "approver"] as const).map((role) => (
            <label key={role} className="block">
              <span className="text-sm">
                {role === "maker"
                  ? t("المُعدّ", "Maker")
                  : role === "checker"
                    ? t("المراجع", "Checker")
                    : t("المعتمد", "Approver")}
              </span>
              <input
                value={actors[role]}
                onChange={(e) => setActors((prev) => ({ ...prev, [role]: e.target.value }))}
                className="w-full border rounded-lg p-2 bg-background"
              />
            </label>
          ))}
          <Button
            disabled={workflowMutation.isPending}
            onClick={() =>
              void guard("collaboration", { actors }, async () => {
                await workflowMutation.mutateAsync();
              })
            }
          >
            {t("تنفيذ سلسلة الاعتماد", "Run the approval chain")}
          </Button>
          {workflowResult && <p role="status">{workflowResult}</p>}
        </Card>
      )}

      {state && tab === "analytics" && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold">
            {t("خريطة الإتقان ودليل xAPI", "Mastery map and xAPI evidence")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t(
              "احتمالية إتقان قابلة للشرح بمنهج BKT من محاولاتك الفعلية، والنجاح بمساعدة أضعف دليلاً من النجاح المستقل. عبارات xAPI جاهزة للتصدير المؤسسي، ولا ندّعي توافق LTI أو cmi5 بعد.",
              "Explainable BKT mastery probability from your actual attempts; assisted success is weaker evidence than unaided success. xAPI statements are ready for institutional export; we do not yet claim LTI or cmi5 conformance.",
            )}
          </p>
          <ul className="space-y-3">
            {state.skills.map((skill) => (
              <li key={skill.skillId}>
                <div className="flex justify-between text-sm">
                  <span>{pick(skill.title)}</span>
                  <span>
                    {skill.band} · {Math.round(skill.pKnown * 100)}% · {skill.attempts}{" "}
                    {t("محاولة", "attempts")}
                  </span>
                </div>
                <div
                  className="h-2 bg-muted rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuenow={Math.round(skill.pKnown * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={pick(skill.title)}
                >
                  <div
                    className="h-full bg-gold"
                    style={{ width: `${Math.round(skill.pKnown * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="text-sm">
            {t(
              `أدلة مسجلة في المختبر: ${state.evidenceCount}`,
              `Lab evidence recorded: ${state.evidenceCount}`,
            )}
          </p>
          <Button variant="outline" onClick={downloadXapi} disabled={state.xapiCount === 0}>
            <Download className="w-4 h-4 me-1" />{" "}
            {t("تصدير عبارات xAPI (JSON)", "Export xAPI statements (JSON)")}
          </Button>
        </Card>
      )}
    </div>
  );
}
