import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Briefcase, Target } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section } from "@/components/site/Section";
import { CAREER_TRACKS, TRACK_IP_DISCLAIMER, TRACK_QUESTIONS } from "@/data/career-tracks";

export const Route = createFileRoute("/tracks/")({
  head: () => ({
    meta: [
      { title: "المحاسبة لغير المحاسبين وأساسيات CMA | BMK Career Simulation" },
      {
        name: "description",
        content:
          "مساران بالعربية والإنجليزية: المحاسبة لغير المحاسبين، وأساسيات التحضير لـ CMA بمحتوى أصلي وبنك أسئلة وامتحانات تجريبية وبوابة جاهزية.",
      },
      { property: "og:url", content: "https://careersimulation.org/tracks" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/tracks" }],
  }),
  component: TracksPage,
});

function TracksPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";
  return (
    <>
      <PageHeader
        title={isAr ? "مسارات المحاسبة والتحضير المهني" : "Accounting & professional-preparation tracks"}
        subtitle={
          isAr
            ? "منهج واضح، أسئلة أصلية، امتحان تجريبي وبوابة جاهزية — بالعربية والإنجليزية."
            : "A clear curriculum, original questions, a mock exam and a readiness gate — in Arabic and English."
        }
      />
      <Section>
        <div className="grid md:grid-cols-2 gap-6">
          {CAREER_TRACKS.map((track) => {
            const questions = TRACK_QUESTIONS.filter((q) => q.trackId === track.id).length;
            return (
              <div key={track.id} className="card-elevated p-8 flex flex-col">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                    {track.id === "non-accountants" ? <Briefcase className="h-5 w-5" /> : <Target className="h-5 w-5" />}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-cream">
                    {isAr ? track.name.ar : track.name.en}
                  </h3>
                </div>
                <p className="mt-4 text-cream/75 leading-relaxed">
                  {isAr ? track.tagline.ar : track.tagline.en}
                </p>
                <p className="mt-2 text-sm text-cream/60">
                  {isAr ? track.audience.ar : track.audience.en}
                </p>
                <div className="gold-divider my-5" />
                <p className="text-sm text-cream/70">
                  {track.modules.length} {isAr ? "وحدات" : "modules"} · {questions}{" "}
                  {isAr ? "سؤالاً أصلياً" : "original questions"} ·{" "}
                  {track.modules.reduce((n, m) => n + m.minutes, 0)}{" "}
                  {isAr ? "دقيقة" : "minutes"}
                </p>
                <div className="mt-auto pt-6">
                  <a
                    href={`/tracks/${track.id}`}
                    className="inline-flex items-center gap-2 bg-gold text-navy-deep px-5 py-2.5 rounded-md font-semibold text-sm hover:bg-gold/90 transition-colors"
                  >
                    {isAr ? "ابدأ المسار والامتحان التجريبي" : "Open track & mock exam"}
                    <ArrowRight className={`h-4 w-4 ${isAr ? "rotate-180" : ""}`} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-xs leading-relaxed text-cream/55">
          {isAr ? TRACK_IP_DISCLAIMER.ar : TRACK_IP_DISCLAIMER.en}
        </p>
      </Section>
    </>
  );
}
