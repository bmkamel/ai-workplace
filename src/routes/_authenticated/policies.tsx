import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Shield, ScrollText, AlertTriangle, ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPoliciesPublic, type PublicPolicy } from "@/lib/quests.functions";

export const Route = createFileRoute("/_authenticated/policies")({
  component: PoliciesIndex,
});

function PoliciesIndex() {
  const { lang } = useLang();
  const ar = lang === "ar";

  const fetchPolicies = useServerFn(getPoliciesPublic);
  const { data: policiesData } = useQuery({
    queryKey: ["policies-public"],
    queryFn: () => fetchPolicies(),
  });
  const POLICIES = policiesData ?? [];
  // Group by category
  const groups = POLICIES.reduce<Record<string, PublicPolicy[]>>((acc, p) => {
    (acc[p.category] ||= []).push(p);
    return acc;
  }, {});

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      {/* Hero */}
      <header className="rounded-2xl border border-gold/30 bg-navy/60 p-6 backdrop-blur">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gold/15 flex items-center justify-center">
            <ScrollText className="w-5 h-5 text-gold" />
          </div>
          <div>
            <h1 className="font-display text-2xl md:text-3xl text-cream">
              {ar ? "سياسات وإجراءات الشركة الافتراضية" : "Virtual Company — Policies & Procedures"}
            </h1>
            <p className="text-cream/70 text-sm mt-1">
              {ar
                ? "تعلّم كيف تتصرّف في أي موقف مالي حقيقي: من استلام فاتورة حتى صرفها، مرورًا بفصل المهام ومصفوفة الصلاحيات."
                : "Learn how to act in any real finance situation: from invoice receipt to payment, through SoD and the authority matrix."}
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-3 mt-4">
          <InfoCard
            icon={<BookOpen className="w-4 h-4" />}
            titleAr="ابدأ من هنا"
            titleEn="Start here"
            bodyAr="كل سياسة فيها: الهدف، الخطوات، المستندات، الضوابط، الأخطاء الشائعة، وسيناريوهات تفاعلية."
            bodyEn="Each policy includes: purpose, steps, documents, controls, pitfalls, and interactive scenarios."
            ar={ar}
          />
          <InfoCard
            icon={<Shield className="w-4 h-4" />}
            titleAr="فصل المهام (SoD)"
            titleEn="Segregation of Duties"
            bodyAr="نفس الشخص لا يجوز أن يُفوّض + يُنفّذ + يحفظ + يُسجّل + يُراجع. هذه القاعدة تحميك من الاحتيال."
            bodyEn="One person cannot Authorize + Execute + hold Custody + Record + Reconcile. This rule prevents fraud."
            ar={ar}
          />
          <InfoCard
            icon={<AlertTriangle className="w-4 h-4" />}
            titleAr="مصفوفة الصلاحيات"
            titleEn="Authority Matrix"
            bodyAr="كل دور وظيفي له سقف اعتماد محدد. لا اعتماد ذاتي، ولا تجزئة فواتير، ولا تجاوز للحدود."
            bodyEn="Every role has an approval cap. No self-approval, no invoice splitting, no overruns."
            ar={ar}
          />
        </div>
      </header>

      {/* Policy list */}
      {Object.entries(groups).map(([cat, items]) => (
        <section key={cat} className="space-y-3">
          <h2 className="text-cream/90 font-semibold text-lg flex items-center gap-2">
            <span className="w-1.5 h-5 bg-gold rounded-full" /> {cat}
          </h2>
          <div className="grid md:grid-cols-2 gap-3">
            {items.map((p) => (
              <Link
                key={p.slug}
                to="/policies/$slug"
                params={{ slug: p.slug }}
                className="group rounded-xl border border-cream/10 hover:border-gold/50 bg-navy/40 p-4 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-cream font-semibold">
                      {ar ? p.titleAr : p.titleEn}
                    </h3>
                    <p className="text-cream/70 text-xs leading-relaxed line-clamp-3">
                      {ar ? p.purposeAr : p.purposeEn}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gold opacity-0 group-hover:opacity-100 rtl:rotate-180 transition" />
                </div>
                <div className="mt-3 flex items-center gap-2 text-[11px]">
                  <Badge>{p.steps.length} {ar ? "خطوة" : "steps"}</Badge>
                  <Badge>{p.controls.length} {ar ? "ضابط رقابي" : "controls"}</Badge>
                  <Badge>
                    {p.scenarios.length} {ar ? "سيناريو" : "scenarios"}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function InfoCard({
  icon,
  titleAr,
  titleEn,
  bodyAr,
  bodyEn,
  ar,
}: {
  icon: React.ReactNode;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  ar: boolean;
}) {
  return (
    <div className="rounded-xl border border-cream/10 bg-cream/[0.03] p-3">
      <div className="flex items-center gap-2 text-gold text-sm font-semibold mb-1">
        {icon}
        <span>{ar ? titleAr : titleEn}</span>
      </div>
      <p className="text-cream/70 text-xs leading-relaxed">
        {ar ? bodyAr : bodyEn}
      </p>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="px-2 py-0.5 rounded-full bg-gold/10 text-gold border border-gold/30">
      {children}
    </span>
  );
}
