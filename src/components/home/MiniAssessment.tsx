import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Brain, CheckCircle2, XCircle, Sparkles, ArrowLeft, ArrowRight, Trophy, RotateCcw } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

type Q = {
  q: { ar: string; en: string };
  options: { ar: string; en: string }[];
  correct: number;
  explain: { ar: string; en: string };
};

const QUESTIONS: Q[] = [
  {
    q: {
      ar: "شركة اشترت بضاعة بـ 10,000 ريال نقداً. ما القيد الصحيح؟",
      en: "A company purchased inventory for SAR 10,000 in cash. What is the correct entry?",
    },
    options: [
      { ar: "من ح/ المخزون  إلى ح/ النقدية", en: "Dr Inventory  Cr Cash" },
      { ar: "من ح/ النقدية  إلى ح/ المخزون", en: "Dr Cash  Cr Inventory" },
      { ar: "من ح/ المصروفات  إلى ح/ النقدية", en: "Dr Expense  Cr Cash" },
      { ar: "من ح/ الموردين  إلى ح/ المخزون", en: "Dr Vendors  Cr Inventory" },
    ],
    correct: 0,
    explain: {
      ar: "المخزون أصل يزيد بالمدين، والنقدية أصل ينقص بالدائن.",
      en: "Inventory is an asset (debit to increase); cash is an asset (credit to decrease).",
    },
  },
  {
    q: {
      ar: "وفقاً لـ IFRS 15، متى يُعترف بالإيراد؟",
      en: "Under IFRS 15, when is revenue recognized?",
    },
    options: [
      { ar: "عند استلام النقد", en: "When cash is received" },
      { ar: "عند نقل السيطرة للعميل", en: "When control transfers to the customer" },
      { ar: "عند إصدار الفاتورة", en: "When the invoice is issued" },
      { ar: "في نهاية السنة المالية", en: "At year-end" },
    ],
    correct: 1,
    explain: {
      ar: "IFRS 15 يعتمد على نموذج نقل السيطرة (Control Model) وليس الفوترة أو النقد.",
      en: "IFRS 15 uses the control transfer model, not billing or cash receipt.",
    },
  },
  {
    q: {
      ar: "ما هو معدل الإهلاك السنوي لأصل بـ 100,000 ريال، عمر إنتاجي 5 سنوات، بالطريقة القسط الثابت؟",
      en: "Straight-line depreciation for an asset of SAR 100,000 with a 5-year useful life?",
    },
    options: [
      { ar: "10,000 ريال", en: "SAR 10,000" },
      { ar: "20,000 ريال", en: "SAR 20,000" },
      { ar: "25,000 ريال", en: "SAR 25,000" },
      { ar: "50,000 ريال", en: "SAR 50,000" },
    ],
    correct: 1,
    explain: {
      ar: "100,000 ÷ 5 = 20,000 ريال سنوياً.",
      en: "100,000 ÷ 5 = SAR 20,000 per year.",
    },
  },
  {
    q: {
      ar: "في SAP، ما هو رمز عملية إدخال قيد يومي مالي؟",
      en: "In SAP, which T-code posts a financial journal entry?",
    },
    options: [
      { ar: "ME21N", en: "ME21N" },
      { ar: "FB50", en: "FB50" },
      { ar: "MIRO", en: "MIRO" },
      { ar: "VA01", en: "VA01" },
    ],
    correct: 1,
    explain: {
      ar: "FB50 مخصص للقيود المالية العامة. ME21N للمشتريات، MIRO للفواتير، VA01 للمبيعات.",
      en: "FB50 posts general GL entries. ME21N = POs, MIRO = invoice verification, VA01 = sales orders.",
    },
  },
  {
    q: {
      ar: "ما نسبة ضريبة القيمة المضافة الأساسية في السعودية؟",
      en: "What is the standard VAT rate in Saudi Arabia?",
    },
    options: [
      { ar: "5%", en: "5%" },
      { ar: "10%", en: "10%" },
      { ar: "15%", en: "15%" },
      { ar: "20%", en: "20%" },
    ],
    correct: 2,
    explain: {
      ar: "تم رفع نسبة الـ VAT في السعودية إلى 15% منذ يوليو 2020.",
      en: "Saudi Arabia raised its VAT rate to 15% effective July 2020.",
    },
  },
];

export function MiniAssessment() {
  const { lang, dir } = useLang();
  const ar = lang === "ar";
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const isFinished = step >= QUESTIONS.length;
  const score = answers.filter((a, i) => a === QUESTIONS[i].correct).length;
  const percent = Math.round((score / QUESTIONS.length) * 100);

  const level = ar
    ? percent >= 80 ? "متقدم" : percent >= 50 ? "متوسط" : "مبتدئ"
    : percent >= 80 ? "Advanced" : percent >= 50 ? "Intermediate" : "Beginner";

  const levelColor = percent >= 80 ? "text-emerald-400" : percent >= 50 ? "text-gold" : "text-amber-400";

  const submit = () => {
    if (selected === null) return;
    setShowFeedback(true);
  };

  const next = () => {
    if (selected === null) return;
    setAnswers([...answers, selected]);
    setSelected(null);
    setShowFeedback(false);
    setStep(step + 1);
  };

  const reset = () => {
    setStep(0);
    setAnswers([]);
    setSelected(null);
    setShowFeedback(false);
  };

  const current = QUESTIONS[step];
  const isCorrect = showFeedback && selected === current?.correct;

  return (
    <section
      dir={dir}
      className="relative px-5 py-20 sm:px-6 md:py-28 lg:px-8"
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy/40 px-4 py-1.5 text-xs font-medium text-gold backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            {ar ? "جرّب المنصة الآن" : "Try the platform now"}
          </span>
          <h2 className="mt-6 text-3xl font-extrabold leading-tight text-cream md:text-5xl">
            {ar ? "اختبر مهاراتك في " : "Test your skills in "}
            <span className="text-shimmer-gold">{ar ? "٦٠ ثانية" : "60 seconds"}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-cream/70 md:text-lg">
            {ar
              ? "٥ أسئلة سريعة تكشف مستواك في المحاسبة والـ ERP — نتيجة فورية وتوصية مخصصة."
              : "5 quick questions reveal your accounting & ERP level — instant score and a tailored recommendation."}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-navy/60 p-6 backdrop-blur-xl md:p-10">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(500px 260px at 80% -10%, color-mix(in oklab, var(--gold) 18%, transparent), transparent 70%)",
            }}
          />

          {!isFinished ? (
            <div className="relative">
              {/* Progress */}
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
                  <Brain className="h-4 w-4" />
                  {ar ? `سؤال ${step + 1} من ${QUESTIONS.length}` : `Question ${step + 1} of ${QUESTIONS.length}`}
                </div>
                <div className="h-1.5 w-32 overflow-hidden rounded-full bg-cream/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold to-gold-soft transition-all duration-500"
                    style={{ width: `${((step) / QUESTIONS.length) * 100}%` }}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="text-xl font-bold leading-relaxed text-cream md:text-2xl">
                    {ar ? current.q.ar : current.q.en}
                  </h3>

                  <div className="mt-6 grid gap-3">
                    {current.options.map((opt, i) => {
                      const isSelected = selected === i;
                      const isRight = showFeedback && i === current.correct;
                      const isWrong = showFeedback && isSelected && i !== current.correct;

                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={showFeedback}
                          onClick={() => setSelected(i)}
                          className={`group flex items-center justify-between rounded-2xl border p-4 text-start transition ${
                            isRight
                              ? "border-emerald-400/60 bg-emerald-400/10 text-cream"
                              : isWrong
                                ? "border-red-400/60 bg-red-400/10 text-cream"
                                : isSelected
                                  ? "border-gold bg-gold/10 text-cream"
                                  : "border-cream/15 bg-navy/40 text-cream/85 hover:border-gold/50 hover:bg-navy-light/30"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span
                              className={`grid h-8 w-8 flex-none place-items-center rounded-lg text-xs font-bold ${
                                isRight
                                  ? "bg-emerald-400 text-navy-deep"
                                  : isWrong
                                    ? "bg-red-400 text-navy-deep"
                                    : isSelected
                                      ? "bg-gold text-navy-deep"
                                      : "bg-cream/10 text-cream/70"
                              }`}
                            >
                              {String.fromCharCode(65 + i)}
                            </span>
                            <span className="text-sm md:text-base">{ar ? opt.ar : opt.en}</span>
                          </span>
                          {isRight && <CheckCircle2 className="h-5 w-5 flex-none text-emerald-400" />}
                          {isWrong && <XCircle className="h-5 w-5 flex-none text-red-400" />}
                        </button>
                      );
                    })}
                  </div>

                  {showFeedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mt-5 rounded-2xl border p-4 text-sm ${
                        isCorrect
                          ? "border-emerald-400/40 bg-emerald-400/5 text-emerald-100"
                          : "border-red-400/40 bg-red-400/5 text-red-100"
                      }`}
                    >
                      <div className="mb-1 font-bold">
                        {isCorrect
                          ? ar ? "إجابة صحيحة ✨" : "Correct ✨"
                          : ar ? "إجابة خاطئة" : "Incorrect"}
                      </div>
                      <div className="text-cream/80">{ar ? current.explain.ar : current.explain.en}</div>
                    </motion.div>
                  )}

                  <div className="mt-6 flex justify-end">
                    {!showFeedback ? (
                      <button
                        type="button"
                        onClick={submit}
                        disabled={selected === null}
                        className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-2.5 text-sm font-bold text-navy-deep transition hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {ar ? "تحقق" : "Check"}
                        <Arrow className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={next}
                        className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-2.5 text-sm font-bold text-navy-deep transition hover:bg-gold-soft"
                      >
                        {step + 1 === QUESTIONS.length
                          ? ar ? "شاهد نتيجتك" : "See your result"
                          : ar ? "التالي" : "Next"}
                        <Arrow className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="relative text-center"
            >
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gold/15 text-gold">
                <Trophy className="h-8 w-8" />
              </div>
              <div className="text-sm font-bold uppercase tracking-widest text-gold">
                {ar ? "نتيجتك" : "Your result"}
              </div>
              <div className="mt-3 flex items-baseline justify-center gap-2">
                <span className="text-6xl font-extrabold text-cream md:text-7xl">{score}</span>
                <span className="text-2xl font-bold text-cream/50">/ {QUESTIONS.length}</span>
              </div>
              <div className={`mt-2 text-lg font-bold ${levelColor}`}>
                {percent}% · {level}
              </div>

              <div className="mx-auto mt-6 max-w-md rounded-2xl border border-gold/25 bg-navy/50 p-5 text-start">
                <div className="text-xs font-bold uppercase tracking-widest text-gold">
                  {ar ? "توصيتنا" : "Our recommendation"}
                </div>
                <p className="mt-2 text-sm leading-6 text-cream/85 md:text-base">
                  {percent >= 80
                    ? ar
                      ? "مستوى ممتاز! أنت جاهز لمحاكاة وظائف متقدمة (محلل مالي، مدير حسابات). ابدأ في بيئة العمل الافتراضية اليوم."
                      : "Excellent level! You're ready for advanced role simulations (financial analyst, chief accountant). Jump into the virtual workspace today."
                    : percent >= 50
                      ? ar
                        ? "مستوى جيد مع فجوات محددة. خطة تدريب مخصصة داخل المنصة ستوصلك للمستوى المتقدم خلال أسابيع."
                        : "Good level with specific gaps. A tailored in-platform training plan will get you to advanced level within weeks."
                      : ar
                        ? "بداية جيدة! نوصي بأكاديميات الأساسيات + محاكاة يوم عمل مصغّر لبناء الخبرة سريعاً."
                        : "Good start! We recommend our fundamentals academies + a mini virtual workday to build experience fast."}
                </p>
              </div>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/auth"
                  search={{ mode: "signup", redirect: "/onboarding" }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gold px-8 py-3.5 text-base font-bold text-navy-deep shadow-[0_20px_60px_-15px_color-mix(in_oklab,var(--gold)_60%,transparent)] hover:bg-gold-soft"
                >
                  {ar ? "احصل على خطتك الكاملة مجاناً" : "Get your full plan — free"}
                  <Arrow className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-2 rounded-2xl border border-gold/40 bg-navy/40 px-6 py-3.5 text-sm font-semibold text-cream hover:border-gold hover:bg-navy-light/30"
                >
                  <RotateCcw className="h-4 w-4 text-gold" />
                  {ar ? "أعد الاختبار" : "Retake"}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
