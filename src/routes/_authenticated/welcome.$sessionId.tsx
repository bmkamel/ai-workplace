import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getOrCreateEmployeeIdentity } from "@/lib/employee-identity.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { BadgeCheck, Mail, Laptop, Building2, UserCircle2, MapPin, Loader2, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/welcome/$sessionId")({
  head: () => ({ meta: [{ title: "Welcome — BMK" }] }),
  component: WelcomePage,
});

type Identity = {
  employee_no: string;
  badge_no: string;
  corp_email: string;
  laptop_id: string;
  department_name: string;
  manager_name: string;
  manager_email: string;
  office_location: string | null;
  hire_date: string;
};

function WelcomePage() {
  const { sessionId } = Route.useParams();
  const { lang } = useLang();
  const ar = lang === "ar";
  const provision = useServerFn(getOrCreateEmployeeIdentity);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    provision({ data: { sessionId } })
      .then((r) => setIdentity(r.identity as Identity))
      .catch((e: Error) => setErr(e.message));
  }, [sessionId, provision]);

  if (err) return <div className="p-8 text-center text-destructive">{err}</div>;
  if (!identity) {
    return (
      <div className="min-h-[60vh] grid place-items-center text-cream/70">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    );
  }

  const rows: { icon: typeof Mail; label: string; label_ar: string; value: string }[] = [
    { icon: UserCircle2, label: "Employee No.", label_ar: "الرقم الوظيفي", value: identity.employee_no },
    { icon: BadgeCheck, label: "Badge", label_ar: "البطاقة", value: identity.badge_no },
    { icon: Mail, label: "Corporate Email", label_ar: "البريد المؤسسي", value: identity.corp_email },
    { icon: Laptop, label: "Laptop ID", label_ar: "جهاز العمل", value: identity.laptop_id },
    { icon: Building2, label: "Department", label_ar: "الإدارة", value: identity.department_name },
    { icon: UserCircle2, label: "Manager", label_ar: "المدير المباشر", value: `${identity.manager_name} · ${identity.manager_email}` },
    ...(identity.office_location ? [{ icon: MapPin, label: "Office", label_ar: "المكتب", value: identity.office_location }] : []),
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-8 py-12">
      <div className="text-center mb-8">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gold/20 mb-4">
          <BadgeCheck className="h-9 w-9 text-gold" />
        </div>
        <h1 className="font-display text-3xl font-bold text-cream mb-2">
          {ar ? "أهلاً بك في فريقنا!" : "Welcome to the team!"}
        </h1>
        <p className="text-cream/70">
          {ar
            ? "تم تجهيز بطاقتك المهنية وحسابك وأدوات العمل. ابدأ يومك الأول الآن."
            : "Your badge, account and work tools are ready. Start your first day below."}
        </p>
      </div>

      <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-navy-deep to-card/60 p-6 shadow-xl shadow-gold/10">
        <div className="grid sm:grid-cols-2 gap-4">
          {rows.map(({ icon: Icon, label, label_ar, value }) => (
            <div key={label} className="rounded-lg border border-border/40 bg-card/40 p-4 flex items-start gap-3">
              <Icon className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs uppercase tracking-wide text-cream/50">{ar ? label_ar : label}</div>
                <div className="text-cream font-medium truncate">{value}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-xs text-cream/50 text-right">
          {ar ? "تاريخ الانضمام" : "Hire date"}: {identity.hire_date}
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          to="/workspace/$id"
          params={{ id: sessionId }}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold/90"
        >
          {ar ? "ابدأ يومي الأول" : "Start my first day"} <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/journey"
          className="inline-flex items-center justify-center gap-2 rounded-md border border-gold/40 px-5 py-2.5 text-sm text-cream hover:bg-gold/10"
        >
          {ar ? "خريطة رحلتي" : "My journey map"}
        </Link>
      </div>
    </div>
  );
}
