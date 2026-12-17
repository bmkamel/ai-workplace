import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Calculator,
  Database,
  BarChart3,
  Receipt,
  ShieldCheck,
  MessagesSquare,
  Building2,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, SectionHeading, BulletList } from "@/components/site/Section";
import {
  SIMULATOR_CATALOG,
  SIMULATION_CHECK,
  gradeSimulationCheck,
} from "@/lib/thin-routes-batch2";

export const Route = createFileRoute("/simulation")({
  head: () => ({
    meta: [
      { title: "محاكي SAP وOracle وOdoo وExcel للمحاسبين | BMK" },
      {
        name: "description",
        content:
          "تدريب عملي على محاكيات على نمط SAP وOracle وNetSuite وOdoo وDynamics وWorkday، مع دروس Excel وPower BI والضريبة والتدقيق ومقابلات عمل بالذكاء الاصطناعي. العلامات التجارية لأصحابها وBMK غير تابعة لها.",
      },
      { property: "og:title", content: "محاكي SAP وOracle وOdoo وExcel للمحاسبين | BMK" },
      {
        property: "og:description",
        content: "نفّذ قيودًا وفواتير وأوامر شراء على محاكيات ERP تدريبية على نمط الأنظمة التي تستخدمها الشركات، ببيانات شركات افتراضية من الشرق الأوسط.",
      },
      { property: "og:url", content: "https://careersimulation.org/simulation" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/simulation" }],
  }),
  component: SimulationPage,
});

function SimulationPage() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const [selected, setSelected] = useState<string | null>(null);
  const [graded, setGraded] = useState(false);
  const result = gradeSimulationCheck(selected);
  const icons = [
    <Calculator key="c" className="h-5 w-5" />,
    <Database key="d" className="h-5 w-5" />,
    <BarChart3 key="b" className="h-5 w-5" />,
    <Receipt key="r" className="h-5 w-5" />,
    <ShieldCheck key="s" className="h-5 w-5" />,
    <MessagesSquare key="m" className="h-5 w-5" />,
  ];

  return (
    <>
      <PageHeader title={t.simulation.title} subtitle={t.simulation.subtitle} />

      <Section>
        <SectionHeading title={t.simulation.sectorsTitle} />
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {t.simulation.sectors.map((s) => (
            <div
              key={s}
              className="card-elevated p-5 flex items-center gap-3 hover:border-gold/60 transition-colors"
            >
              <Building2 className="h-5 w-5 text-gold shrink-0" />
              <span className="text-cream font-medium">{s}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading title={t.simulation.title} />
        <div className="grid md:grid-cols-2 gap-6">
          {t.simulation.labs.map((lab, i) => (
            <div key={lab.title} className="card-elevated p-7">
              <div className="flex items-center gap-3 mb-4">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                  {icons[i]}
                </div>
                <h3 className="font-display text-xl font-semibold text-cream">
                  {lab.title}
                </h3>
              </div>
              <BulletList items={lab.items} />
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          title={ar ? "المحاكيات الثمانية — ادخل ونفّذ مهمة مقيّمة" : "The eight simulators — enter and complete an assessed task"}
        />
        <p className="text-cream/70 text-sm mb-5 max-w-3xl">
          {ar
            ? "هذه محاكاة تدريبية على نمط الأنظمة المهنية، ببيانات افتراضية، وليست الأنظمة الأصلية ولا تمنح اعتماداً من أصحاب العلامات التجارية. العلامات التجارية ملك لأصحابها، وBMK غير تابعة لها. يتطلب الدخول تسجيل الدخول إلى حسابك."
            : "These are training simulations modelled on professional systems, with fictional data — not the original products and carrying no vendor endorsement. Trademarks belong to their owners; BMK is not affiliated with them. Entry requires signing in."}
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SIMULATOR_CATALOG.map((sim) => (
            <div key={sim.id} className="card-elevated p-5 flex flex-col">
              <h3 className="font-display text-lg font-semibold text-cream">{sim.name}</h3>
              <p className="text-cream/70 text-sm mt-2 flex-1">{ar ? sim.task.ar : sim.task.en}</p>
              <a
                href={sim.href}
                className="mt-4 inline-flex items-center rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft transition-colors"
              >
                {ar ? "دخول المحاكي" : "Enter simulator"}
              </a>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/office-skills" className="inline-flex items-center rounded-md border border-gold/50 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/10">
            {ar ? "مهارات Excel وMicrosoft Office" : "Excel and Microsoft Office skills"}
          </a>
          <a href="/erp" className="inline-flex items-center rounded-md border border-gold/50 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/10">
            {ar ? "محاكي المحاسبة العام: قيود وميزان مراجعة" : "General accounting simulator: journals and trial balance"}
          </a>
        </div>
      </Section>

      <Section>
        <SectionHeading title={ar ? "تحقق سريع قبل أن تبدأ" : "A quick check before you start"} />
        <div className="card-elevated p-7 max-w-3xl">
          <p className="text-cream font-medium">
            {ar ? SIMULATION_CHECK.question.ar : SIMULATION_CHECK.question.en}
          </p>
          <div className="mt-4 space-y-2">
            {SIMULATION_CHECK.options.map((opt) => (
              <label
                key={opt.id}
                className={`flex items-start gap-3 rounded-md border px-4 py-3 text-sm cursor-pointer ${
                  selected === opt.id ? "border-gold bg-gold/10" : "border-cream/15"
                } text-cream/90`}
              >
                <input
                  type="radio"
                  name="simulation-check"
                  className="mt-1"
                  checked={selected === opt.id}
                  onChange={() => { setSelected(opt.id); setGraded(false); }}
                />
                <span>{ar ? opt.label.ar : opt.label.en}</span>
              </label>
            ))}
          </div>
          <button
            disabled={!selected}
            onClick={() => setGraded(true)}
            className="mt-5 inline-flex items-center rounded-md bg-gold px-5 py-2.5 font-semibold text-navy-deep disabled:opacity-50 hover:bg-gold-soft transition-colors"
          >
            {ar ? "صحّح الإجابة" : "Check my answer"}
          </button>
          {graded && result.answered && (
            <div className={`mt-5 rounded-md border px-4 py-3 text-sm ${result.correct ? "border-emerald-400/50 text-emerald-200" : "border-red-400/50 text-red-200"}`}>
              <p className="font-semibold">
                {result.correct
                  ? ar ? "إجابة صحيحة. أحسنت." : "Correct answer. Well done."
                  : ar ? "إجابة غير صحيحة. راجع الشرح التالي ثم أعد المحاولة." : "Incorrect. Read the explanation, then try again."}
              </p>
              <p className="mt-2 text-cream/85">
                <span className="text-gold font-semibold">
                  {ar ? "إرشاد مساعدك الذكي: " : "Guidance from your smart assistant: "}
                </span>
                {ar ? SIMULATION_CHECK.explanation.ar : SIMULATION_CHECK.explanation.en}
              </p>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}