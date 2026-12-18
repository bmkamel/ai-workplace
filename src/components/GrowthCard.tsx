import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { claimMonthlyDistinction, claimReferral, getMyGrowth, setProfilePublic, REFERRAL_POINTS } from "@/lib/growth-public.functions";
import { ShareButtons } from "@/components/ShareButtons";

export function GrowthCard() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const qc = useQueryClient();
  const fetchGrowth = useServerFn(getMyGrowth);
  const setPublic = useServerFn(setProfilePublic);
  const claim = useServerFn(claimReferral);
  const claimTop = useServerFn(claimMonthlyDistinction);
  const { data } = useQuery({ queryKey: ["my-growth"], queryFn: () => fetchGrowth() });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    claimTop().then((r) => { if (r.issued) toast.success(ar ? `مبروك! حصلت على شهادة تميّز (المركز ${r.rank})` : `Congrats! Distinction certificate earned (#${r.rank})`); }).catch(() => {});
    const ref = localStorage.getItem("bmk:ref");
    if (!ref) return;
    claim({ data: { referrerId: ref } })
      .then((r) => { if (r.ok || r.reason !== "onboarding_incomplete") localStorage.removeItem("bmk:ref"); if (r.ok) toast.success(ar ? `حصلت على ${REFERRAL_POINTS} نقطة ترحيب!` : `You earned ${REFERRAL_POINTS} welcome points!`); })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) return null;
  const origin = "https://careersimulation.org";
  const profileUrl = `${origin}/u/${data.userId}`;
  const refUrl = `${origin}/?ref=${data.userId}`;
  const copy = (s: string) => navigator.clipboard.writeText(s).then(() => toast.success(ar ? "تم النسخ" : "Copied"));

  return (
    <section className="rounded-xl border border-gold/20 bg-card/40 p-5" dir={ar ? "rtl" : "ltr"}>
      <h2 className="font-display text-lg text-cream">{ar ? "انشر إنجازاتك" : "Share your progress"}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="flex items-center gap-2 text-sm text-cream/80">
            <input
              type="checkbox" checked={data.isPublic} disabled={busy}
              onChange={async (e) => {
                setBusy(true);
                await setPublic({ data: { isPublic: e.target.checked } }).catch(() => toast.error("Error"));
                await qc.invalidateQueries({ queryKey: ["my-growth"] });
                setBusy(false);
              }}
            />
            {ar ? "اجعل ملفي المهني عامًا" : "Make my profile public"}
          </label>
          {data.isPublic && (
            <div className="mt-2 flex flex-wrap gap-2">
              <Link to="/u/$id" params={{ id: data.userId }} className="text-xs text-gold underline">{ar ? "عرض ملفي" : "View profile"}</Link>
              <a className="text-xs text-gold underline" target="_blank" rel="noopener noreferrer"
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(profileUrl)}`}>LinkedIn</a>
              <button className="text-xs text-gold underline" onClick={() => copy(profileUrl)}>{ar ? "نسخ الرابط" : "Copy link"}</button>
            </div>
          )}
        </div>
        <div>
          <p className="text-sm text-cream/80">
            {ar ? `ادعُ صديقًا واحصلا معًا على ${REFERRAL_POINTS} نقطة` : `Invite a friend — you both get ${REFERRAL_POINTS} points`}
          </p>
          <ShareButtons
            className="mt-2"
            url={refUrl}
            text={ar ? "أتدرّب على وظائف المحاسبة في محاكاة عمل حقيقية على BMK — انضم معي:" : "I'm training for accounting jobs in a real work simulation on BMK — join me:"}
          />
          <p className="mt-1 text-xs text-cream/50">{ar ? "الدعوات الناجحة" : "Successful invites"}: {data.referrals}</p>
        </div>
      </div>
      <Link to="/challenge" className="mt-4 inline-block text-xs text-gold">{ar ? "لوحة متصدري الشهر ←" : "This month's leaderboard →"}</Link>
    </section>
  );
}
