import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Section } from "@/components/site/Section";
import { Shield, Copyright, FileText, Lock, Globe, BookOpen } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/intellectual-property")({
  head: () => ({
    meta: [
      { title: "Intellectual Property Terms — BMK" },
      {
        name: "description",
        content: "Intellectual property terms and procedures protecting the BMK platform, content, and brand.",
      },
      { property: "og:title", content: "Intellectual Property Terms — BMK" },
      { property: "og:description", content: "Protection of intellectual property, content rights, and brand." },
      { property: "og:url", content: "/intellectual-property" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/intellectual-property" }],
  }),
  component: IntellectualPropertyPage,
});

const COPY = {
  ar: {
    title: "شروط الملكية الفكرية",
    subtitle: "حقوق المحتوى والعلامة التجارية وشروط الاستخدام",
    brandH: "العلامة التجارية واسم المنصة",
    brand1a: "اسم المنصة ",
    brand1b: " (محاكاة المسارات المهنية — BMK Enterprise Career Simulation Platform) وشعارها وشعارها التجاري وكافة الأسماء والرموز والشعارات المرتبطة بها هي ملكية فكرية خاصة بـ BMK ومحمية بموجب قوانين الملكية الفكرية والعلامات التجارية المعمول بها في دولة الإمارات العربية المتحدة والاتفاقيات الدولية.",
    brand2: "يُحظر استخدام الاسم أو الشعار أو أي جزء منهما لأي غرض تجاري أو دعائي دون إذن كتابي مسبق.",
    contentH: "حقوق المحتوى والمواد التدريبية",
    contentItems: [
      "جميع المحتويات التدريبية والأكاديمية والنصوص والفيديوهات والصوتيات والرسوم البيانية وقواعد البيانات والبرمجيات الموجودة على المنصة هي ملكية فكرية حصرية لـ BMK.",
      "يُمنع نسخ أو إعادة إنتاج أو توزيع أو بيع أو تأجير أو ترخيص أي جزء من المحتوى بأي شكل من الأشكال.",
      "يُسمح للمستخدم المسجل بالوصول إلى المحتوى لأغراض التعلم الشخصي فقط ضمن حسابه المعتمد.",
      "يُحظر مشاركة بيانات تسجيل الدخول أو السماح لأي طرف ثالث بالوصول إلى الحساب.",
    ],
    softwareH: "البرمجيات والأنظمة",
    software:
      "الأنظمة المحاسبية التفاعلية ومحاكي ERP ووحدات التقييم والشهادات وجميع الأدوات البرمجية المدمجة في المنصة هي تطوير خاص بـ BMK، ويُحظر هندستها عكسياً أو استخراج أكوادها أو إعادة استخدامها في أي مشروع آخر.",
    ugcH: "المحتوى الذي ينشئه المستخدم",
    ugc:
      "عند رفع أي محتوى من قبل المستخدم (مستندات، تقارير، إجابات تقييم) يمنح المستخدم BMK ترخيصاً غير حصري لاستخدام هذا المحتوى لأغراض التقييم والتحليل والتحسين داخل المنصة، مع الاحتفاظ بالسرية التامة لهوية المستخدم وبياناته الشخصية.",
    legalH: "الإجراءات القانونية",
    legal1:
      "تحتفظ BMK بالحق في اتخاذ كافة الإجراءات القانونية — بما في ذلك اللجوء إلى المحاكم المختصة ومطالبة التعويض المادي — في حال اكتشاف أي انتهاك لحقوق الملكية الفكرية الخاصة بالمنصة.",
    legal2a: "في حال ملاحظة أي استخدام غير مصرح به للمحتوى أو العلامة التجارية، يُرجى الإبلاغ فوراً عبر البريد الإلكتروني ",
    legal2b: ".",
    scopeH: "نطاق التطبيق",
    scope:
      "تُطبق هذه الشروط على كافة النسخ والمنصات والتطبيقات والمواقع الإلكترونية التابعة لـ BMK، بغض النظر عن اللغة أو المنطقة الجغرافية أو جهاز الوصول. أي تحديثات على هذه الشروط يُعلن عنها داخل المنصة وتُعتبر ملزمة من تاريخ النشر.",
    updated: "آخر تحديث: يونيو 2026",
  },
  en: {
    title: "Intellectual Property Terms",
    subtitle: "Content rights, brand, and terms of use",
    brandH: "Brand and platform name",
    brand1a: "The platform name ",
    brand1b:
      " (Career Simulation — BMK Enterprise Career Simulation Platform), its logo, trade dress, and every associated name, symbol, and mark are the exclusive intellectual property of BMK and are protected under the intellectual-property and trademark laws of the United Arab Emirates and applicable international treaties.",
    brand2: "Use of the name, logo, or any part thereof for any commercial or promotional purpose without prior written consent is prohibited.",
    contentH: "Content and training-material rights",
    contentItems: [
      "All training and academic content, texts, videos, audio, graphics, databases, and software on the platform are the exclusive intellectual property of BMK.",
      "Copying, reproducing, distributing, selling, renting, or licensing any part of the content in any form is prohibited.",
      "Registered users may access the content for personal learning only within their approved account.",
      "Sharing login credentials or granting third-party access to the account is prohibited.",
    ],
    softwareH: "Software and systems",
    software:
      "The interactive accounting systems, ERP simulator, assessment engines, certificates, and all embedded software tools are BMK's proprietary development. Reverse engineering, extracting source code, or reusing them in any other project is prohibited.",
    ugcH: "User-generated content",
    ugc:
      "When a user uploads content (documents, reports, assessment answers) they grant BMK a non-exclusive license to use it for assessment, analysis, and platform improvement, while fully preserving the confidentiality of the user's identity and personal data.",
    legalH: "Legal action",
    legal1:
      "BMK reserves the right to take all legal action — including recourse to competent courts and claims for material compensation — upon detecting any infringement of the platform's intellectual-property rights.",
    legal2a: "To report any unauthorized use of the content or brand, please contact us immediately at ",
    legal2b: ".",
    scopeH: "Scope",
    scope:
      "These terms apply to every edition, platform, application, and website belonging to BMK, regardless of language, region, or access device. Updates to these terms will be announced within the platform and become binding from the date of publication.",
    updated: "Last updated: June 2026",
  },
};

function IntellectualPropertyPage() {
  const { lang } = useLang();
  const t = COPY[lang];
  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />

      <Section>
        <div className="space-y-8 max-w-4xl mx-auto">
          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Copyright className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">{t.brandH}</h2>
            </div>
            <p className="text-cream/75 leading-relaxed">
              {t.brand1a}
              <strong className="text-gold">BMK</strong>
              {t.brand1b}
            </p>
            <p className="mt-3 text-cream/75 leading-relaxed">{t.brand2}</p>
          </div>

          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <BookOpen className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">{t.contentH}</h2>
            </div>
            <ul className="space-y-3 text-cream/75 leading-relaxed list-disc list-inside">
              {t.contentItems.map((li, i) => (
                <li key={i}>{li}</li>
              ))}
            </ul>
          </div>

          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">{t.softwareH}</h2>
            </div>
            <p className="text-cream/75 leading-relaxed">{t.software}</p>
          </div>

          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">{t.ugcH}</h2>
            </div>
            <p className="text-cream/75 leading-relaxed">{t.ugc}</p>
          </div>

          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">{t.legalH}</h2>
            </div>
            <p className="text-cream/75 leading-relaxed">{t.legal1}</p>
            <p className="mt-3 text-cream/75 leading-relaxed">
              {t.legal2a}
              <strong className="text-gold">info@careersimulation.org</strong>
              {t.legal2b}
            </p>
          </div>

          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">{t.scopeH}</h2>
            </div>
            <p className="text-cream/75 leading-relaxed">{t.scope}</p>
          </div>

          <p className="text-center text-sm text-cream/50">{t.updated}</p>
        </div>
      </Section>
    </>
  );
}
