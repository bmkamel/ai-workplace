import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  ListChecks,
  Shield,
  FileText,
  AlertTriangle,
  Trophy,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { useQuery } from "@tanstack/react-query";
import {
  awardQuestXP,
  getPolicyPublic,
  gradePolicyScenario,
  type PublicPolicy,
} from "@/lib/quests.functions";

export const Route = createFileRoute("/_authenticated/policies/$slug")({
  loader: ({ params }) => ({ slug: params.slug }),
  errorComponent: ({ error }) => (
    <div className="p-6 text-cream">Error: {(error as Error).message}</div>
  ),
  notFoundComponent: () => (
    <div className="p-6 text-cream">Policy not found.</div>
  ),
  component: PolicyDetail,
});

function PolicyDetail() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const { slug } = Route.useLoaderData();
  const fetchPolicy = useServerFn(getPolicyPublic);
  const { data: policyData, isLoading } = useQuery({
    queryKey: ["policy-public", slug],
    queryFn: () => fetchPolicy({ data: { slug } }),
  });
  if (isLoading) {
    return <div className="p-6 text-cream">{ar ? "جارٍ تحميل السياسة…" : "Loading policy…"}</div>;
  }
  if (!policyData) {
    return <div className="p-6 text-cream">{ar ? "السياسة غير موجودة." : "Policy not found."}</div>;
  }
  const policy = policyData.policy;
  const authorityMatrix = policyData.authorityMatrix;
  const sodMatrix = policyData.sodMatrix;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <Link
        to="/policies"
        className="inline-flex items-center gap-1 text-sm text-cream/70 hover:text-gold"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        {ar ? "كل السياسات" : "All policies"}
      </Link>

      {/* Header */}
      <header className="rounded-2xl border border-gold/30 bg-navy/60 p-6 backdrop-blur">
        <span className="inline-block text-[11px] px-2 py-0.5 rounded-full bg-gold/10 text-gold border border-gold/30">
          {policy.category}
        </span>
        <h1 className="font-display text-2xl md:text-3xl text-cream mt-2">
          {ar ? policy.titleAr : policy.titleEn}
        </h1>
        <p className="text-cream/80 text-sm mt-3 leading-relaxed">
          <span className="text-gold font-semibold">
            {ar ? "الهدف: " : "Purpose: "}
          </span>
          {ar ? policy.purposeAr : policy.purposeEn}
        </p>
        <p className="text-cream/70 text-xs mt-2">
          <span className="text-gold/80">{ar ? "النطاق: " : "Scope: "}</span>
          {ar ? policy.scopeAr : policy.scopeEn}
        </p>
      </header>

      {/* Special inserts for governance policies */}
      {policy.slug === "authority-matrix" && <AuthorityMatrixTable ar={ar} rows={authorityMatrix} />}
      {policy.slug === "segregation-of-duties" && <SodTable ar={ar} rows={sodMatrix} />}

      {/* Steps */}
      <Section
        icon={<ListChecks className="w-4 h-4" />}
        titleAr="الخطوات الإجرائية"
        titleEn="Procedure Steps"
        ar={ar}
      >
        <ol className="space-y-2">
          {policy.steps.map((s) => (
            <li
              key={s.no}
              className="flex gap-3 rounded-lg border border-cream/10 bg-cream/[0.03] p-3"
            >
              <div className="shrink-0 w-7 h-7 rounded-full bg-gold/15 text-gold font-bold flex items-center justify-center text-sm">
                {s.no}
              </div>
              <div className="flex-1">
                <div className="text-cream text-sm leading-relaxed">
                  {ar ? s.ar : s.en}
                </div>
                <div className="text-[11px] text-cream/55 mt-1">
                  {ar ? "المسؤول: " : "Owner: "}
                  <span className="text-gold/90">
                    {ar ? s.responsibleAr : s.responsibleEn}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* Controls + Documents grid */}
      <div className="grid md:grid-cols-2 gap-4">
        <Section
          icon={<Shield className="w-4 h-4" />}
          titleAr="الضوابط الرقابية"
          titleEn="Key Controls"
          ar={ar}
        >
          <ul className="space-y-1.5 text-sm text-cream/85">
            {policy.controls.map((c, i) => (
              <li key={i} className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{ar ? c.ar : c.en}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          icon={<FileText className="w-4 h-4" />}
          titleAr="المستندات المطلوبة"
          titleEn="Required Documents"
          ar={ar}
        >
          <ul className="grid grid-cols-2 gap-1.5 text-xs text-cream/80">
            {(ar ? policy.documentsAr : policy.documentsEn).map((d, i) => (
              <li
                key={i}
                className="px-2 py-1 rounded-md bg-cream/[0.04] border border-cream/10"
              >
                • {d}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {/* Pitfalls */}
      <Section
        icon={<AlertTriangle className="w-4 h-4 text-amber-400" />}
        titleAr="أخطاء شائعة احذرها"
        titleEn="Common Pitfalls"
        ar={ar}
      >
        <ul className="space-y-1.5 text-sm text-cream/85">
          {(ar ? policy.pitfallsAr : policy.pitfallsEn).map((p, i) => (
            <li key={i} className="flex gap-2">
              <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* Scenarios */}
      <Section
        icon={<Target className="w-4 h-4" />}
        titleAr="ماذا ستفعل؟ (سيناريوهات تفاعلية)"
        titleEn="What would you do? (interactive scenarios)"
        ar={ar}
      >
        <div className="space-y-3">
          {policy.scenarios.map((sc) => (
            <ScenarioCard
              key={sc.key}
              policySlug={policy.slug}
              scenario={sc}
              ar={ar}
            />
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ---------- helpers ---------- */

function Section({
  icon,
  titleAr,
  titleEn,
  ar,
  children,
}: {
  icon: React.ReactNode;
  titleAr: string;
  titleEn: string;
  ar: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-cream/10 bg-navy/40 p-4 md:p-5">
      <h2 className="flex items-center gap-2 text-cream font-semibold text-base mb-3">
        <span className="text-gold">{icon}</span>
        {ar ? titleAr : titleEn}
      </h2>
      {children}
    </section>
  );
}

function ScenarioCard({
  policySlug,
  scenario,
  ar,
}: {
  policySlug: string;
  scenario: PublicPolicy["scenarios"][number];
  ar: boolean;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [awarded, setAwarded] = useState(false);
  const [graded, setGraded] = useState<{
    correct: boolean;
    correctKey: string;
    explanationAr: string;
    explanationEn: string;
  } | null>(null);
  const award = useServerFn(awardQuestXP);
  const grade = useServerFn(gradePolicyScenario);
  const correct = graded?.correct ?? false;

  async function choose(key: string) {
    if (picked) return;
    setPicked(key);
    try {
      const result = await grade({
        data: { policySlug, scenarioKey: scenario.key, answerKey: key },
      });
      if (!result) return;
      setGraded(result);
      if (result.correct && !awarded) {
        await award({
          data: {
            kind: "policy_scenario",
            policySlug,
            scenarioKey: scenario.key,
            answerKey: key,
          },
        });
        setAwarded(true);
        toast.success(ar ? "إجابة صحيحة! +25 XP" : "Correct! +25 XP");
      } else if (!result.correct) {
        toast.error(ar ? "إجابة غير دقيقة — راجع الشرح" : "Not quite — read the explanation");
      }
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="rounded-xl border border-cream/10 bg-cream/[0.03] p-4">
      <p className="text-cream text-sm font-medium mb-3 leading-relaxed">
        {ar ? scenario.promptAr : scenario.promptEn}
      </p>
      <div className="space-y-1.5">
        {scenario.options.map((opt) => {
          const isCorrect = graded !== null && opt.key === graded.correctKey;
          const isPicked = picked === opt.key;
          const state =
            !picked
              ? "idle"
              : isPicked && isCorrect
                ? "right"
                : isPicked && !isCorrect
                  ? "wrong"
                  : isCorrect
                    ? "reveal"
                    : "muted";
          return (
            <button
              key={opt.key}
              onClick={() => choose(opt.key)}
              disabled={!!picked}
              className={`w-full text-start text-sm px-3 py-2 rounded-lg border transition flex items-start gap-2 ${
                state === "right"
                  ? "border-emerald-500/60 bg-emerald-500/10 text-cream"
                  : state === "wrong"
                    ? "border-rose-500/60 bg-rose-500/10 text-cream"
                    : state === "reveal"
                      ? "border-emerald-500/40 bg-emerald-500/5 text-cream/90"
                      : state === "muted"
                        ? "border-cream/10 text-cream/50"
                        : "border-cream/15 text-cream hover:border-gold/40"
              }`}
            >
              <span className="font-semibold text-gold w-5">{opt.key.toUpperCase()}.</span>
              <span className="flex-1">{ar ? opt.ar : opt.en}</span>
              {state === "right" && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              {state === "wrong" && <XCircle className="w-4 h-4 text-rose-400" />}
              {state === "reveal" && <CheckCircle2 className="w-4 h-4 text-emerald-400/60" />}
            </button>
          );
        })}
      </div>

      {picked && (
        <div
          className={`mt-3 rounded-lg p-3 text-xs leading-relaxed border ${
            correct
              ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-100"
              : "border-amber-500/30 bg-amber-500/5 text-amber-100"
          }`}
        >
          <div className="flex items-center gap-1.5 font-semibold mb-1">
            <Trophy className="w-3.5 h-3.5" />
            {ar ? "الإجابة الصحيحة والشرح" : "Correct answer & rationale"}
          </div>
          {ar ? graded?.explanationAr : graded?.explanationEn}
        </div>
      )}
    </div>
  );
}

function AuthorityMatrixTable({ ar, rows }: { ar: boolean; rows: Array<{ action: { ar: string; en: string }; staff: string; supervisor: string; manager: string; director: string; cfo: string; ceo: string }> }) {
  const cols = useMemo(
    () =>
      ar
        ? ["الإجراء", "موظف", "مشرف", "مدير", "مدير عام", "CFO", "CEO"]
        : ["Action", "Staff", "Supervisor", "Manager", "Director", "CFO", "CEO"],
    [ar],
  );
  return (
    <Section
      icon={<Shield className="w-4 h-4" />}
      titleAr="مصفوفة الصلاحيات (DoA)"
      titleEn="Delegation of Authority (DoA) Matrix"
      ar={ar}
    >
      <div className="overflow-x-auto rounded-lg border border-cream/10">
        <table className="w-full text-xs">
          <thead className="bg-gold/10 text-gold">
            <tr>
              {cols.map((c) => (
                <th key={c} className="px-3 py-2 text-start font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-cream/10">
            {rows.map((row, i) => (
              <tr key={i} className="text-cream/90 hover:bg-cream/[0.03]">
                <td className="px-3 py-2 text-cream">
                  {ar ? row.action.ar : row.action.en}
                </td>
                <td className="px-3 py-2">{row.staff}</td>
                <td className="px-3 py-2">{row.supervisor}</td>
                <td className="px-3 py-2">{row.manager}</td>
                <td className="px-3 py-2">{row.director}</td>
                <td className="px-3 py-2">{row.cfo}</td>
                <td className="px-3 py-2">{row.ceo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-cream/55">
        {ar
          ? "وجّه الاعتماد دائمًا لأدنى دور يغطّي مبلغ المعاملة. لا اعتماد ذاتي، ولا تجزئة فواتير."
          : "Always route approval to the lowest role that covers the amount. No self-approval, no invoice splitting."}
      </p>
    </Section>
  );
}

function SodTable({ ar, rows }: { ar: boolean; rows: Array<{ area: { ar: string; en: string }; rolesAr: string[]; rolesEn: string[]; riskAr: string; riskEn: string }> }) {
  return (
    <Section
      icon={<Shield className="w-4 h-4" />}
      titleAr="مصفوفة فصل المهام"
      titleEn="SoD Matrix"
      ar={ar}
    >
      <div className="overflow-x-auto rounded-lg border border-cream/10">
        <table className="w-full text-xs">
          <thead className="bg-gold/10 text-gold">
            <tr>
              <th className="px-3 py-2 text-start">
                {ar ? "العملية" : "Process"}
              </th>
              <th className="px-3 py-2 text-start">
                {ar ? "الأدوار التي يجب فصلها" : "Roles that must be separated"}
              </th>
              <th className="px-3 py-2 text-start">
                {ar ? "خطر التجميع" : "Risk if combined"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream/10">
            {rows.map((row, i) => (
              <tr key={i} className="text-cream/90 align-top">
                <td className="px-3 py-2 text-cream font-medium">
                  {ar ? row.area.ar : row.area.en}
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    {(ar ? row.rolesAr : row.rolesEn).map((r) => (
                      <span
                        key={r}
                        className="px-2 py-0.5 rounded-full bg-cream/[0.05] border border-cream/15"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-2 text-rose-300">
                  {ar ? row.riskAr : row.riskEn}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
