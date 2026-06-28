import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Section } from "@/components/site/Section";
import { Shield, Copyright, FileText, Lock, Globe, BookOpen } from "lucide-react";

export const Route = createFileRoute("/intellectual-property")({
  head: () => ({
    meta: [
      { title: "شروط الملكية الفكرية — BMK" },
      {
        name: "description",
        content: "شروط وإجراءات حماية الملكية الفكرية لمنصة BMK ومحتواها وعلامتها التجارية.",
      },
      { property: "og:title", content: "شروط الملكية الفكرية — BMK" },
      { property: "og:description", content: "حماية الملكية الفكرية وحقوق المحتوى والعلامة التجارية." },
      { property: "og:url", content: "/intellectual-property" },
    ],
    links: [{ rel: "canonical", href: "/intellectual-property" }],
  }),
  component: IntellectualPropertyPage,
});

function IntellectualPropertyPage() {
  return (
    <>
      <PageHeader title="شروط الملكية الفكرية" subtitle="حقوق المحتوى والعلامة التجارية وشروط الاستخدام" />

      <Section>
        <div className="space-y-8 max-w-4xl mx-auto">
          {/* Brand */}
          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Copyright className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">
                العلامة التجارية واسم المنصة
              </h2>
            </div>
            <p className="text-cream/75 leading-relaxed">
              اسم المنصة <strong className="text-gold">BMK</strong> (محاكاة المسارات المهنية — BMK Enterprise Career Simulation Platform) وشعارها وشعارها التجاري وكافة الأسماء والرموز والشعارات المرتبطة بها هي ملكية فكرية خاصة بـ BMK ومحمية بموجب قوانين الملكية الفكرية والعلامات التجارية المعمول بها في دولة الإمارات العربية المتحدة والاتفاقيات الدولية.
            </p>
            <p className="mt-3 text-cream/75 leading-relaxed">
              يُحظر استخدام الاسم أو الشعار أو أي جزء منهما لأي غرض تجاري أو دعائي دون إذن كتابي مسبق.
            </p>
          </div>

          {/* Content */}
          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <BookOpen className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">
                حقوق المحتوى والمواد التدريبية
              </h2>
            </div>
            <ul className="space-y-3 text-cream/75 leading-relaxed list-disc list-inside">
              <li>
                جميع المحتويات التدريبية والأكاديمية والنصوص والفيديوهات والصوتيات والرسوم البيانية وقواعد البيانات والبرمجيات الموجودة على المنصة هي ملكية فكرية حصرية لـ BMK.
              </li>
              <li>
                يُمنع نسخ أو إعادة إنتاج أو توزيع أو بيع أو تأجير أو ترخيص أي جزء من المحتوى بأي شكل من الأشكال.
              </li>
              <li>
                يُسمح للمستخدم المسجل بالوصول إلى المحتوى لأغراض التعلم الشخصي فقط ضمن حسابه المعتمد.
              </li>
              <li>
                يُحظر مشاركة بيانات تسجيل الدخول أو السماح لأي طرف ثالث بالوصول إلى الحساب.
              </li>
            </ul>
          </div>

          {/* Software */}
          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">
                البرمجيات والأنظمة
              </h2>
            </div>
            <p className="text-cream/75 leading-relaxed">
              الأنظمة المحاسبية التفاعلية ومحاكي ERP ووحدات التقييم والشهادات وجميع الأدوات البرمجية المدمجة في المنصة هي تطوير خاص بـ BMK، ويُحظر هندستها عكسياً أو استخراج أكوادها أو إعادة استخدامها في أي مشروع آخر.
            </p>
          </div>

          {/* User Generated */}
          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">
                المحتوى الذي ينشئه المستخدم
              </h2>
            </div>
            <p className="text-cream/75 leading-relaxed">
              عند رفع أي محتوى من قبل المستخدم (مستندات، تقارير، إجابات تقييم) يمنح المستخدم BMK ترخيصاً غير حصري لاستخدام هذا المحتوى لأغراض التقييم والتحليل والتحسين داخل المنصة، مع الاحتفاظ بالسرية التامة لهوية المستخدم وبياناته الشخصية.
            </p>
          </div>

          {/* Protection */}
          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">
                الإجراءات القانونية
              </h2>
            </div>
            <p className="text-cream/75 leading-relaxed">
              تحتفظ BMK بالحق في اتخاذ كافة الإجراءات القانونية — بما في ذلك اللجوء إلى المحاكم المختصة ومطالبة التعويض المادي — في حال اكتشاف أي انتهاك لحقوق الملكية الفكرية الخاصة بالمنصة.
            </p>
            <p className="mt-3 text-cream/75 leading-relaxed">
              في حال ملاحظة أي استخدام غير مصرح به للمحتوى أو العلامة التجارية، يُرجى الإبلاغ فوراً عبر البريد الإلكتروني <strong className="text-gold">bmkamel@ymail.com</strong>.
            </p>
          </div>

          {/* Global */}
          <div className="card-elevated p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="h-6 w-6 text-gold shrink-0" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-cream">
                نطاق التطبيق
              </h2>
            </div>
            <p className="text-cream/75 leading-relaxed">
              تُطبق هذه الشروط على كافة النسخ والمنصات والتطبيقات والمواقع الإلكترونية التابعة لـ BMK، بغض النظر عن اللغة أو المنطقة الجغرافية أو جهاز الوصول. أي تحديثات على هذه الشروط يُعلن عنها داخل المنصة وتُعتبر ملزمة من تاريخ النشر.
            </p>
          </div>

          <p className="text-center text-sm text-cream/50">
            آخر تحديث: يونيو 2026
          </p>
        </div>
      </Section>
    </>
  );
}
