export const LEGAL_VERSION = "2026-12-17.1";
export const LEGAL_EFFECTIVE = "2026-12-17";
export const OPERATOR = {
  ar: "BMK Career Simulation (careersimulation.org).",
  en: "BMK Career Simulation (careersimulation.org).",
  email: "info@careersimulation.org",
};

export type LegalSection = { h: string; body: string[] };
export type LegalDoc = {
  slug: "terms" | "privacy" | "refund-policy";
  title: { ar: string; en: string };
  subtitle: { ar: string; en: string };
  sections: { ar: LegalSection[]; en: LegalSection[] };
};

export const LEGAL_DOCS: Record<LegalDoc["slug"], LegalDoc> = {
  terms: {
    slug: "terms",
    title: { ar: "الشروط والأحكام", en: "Terms and Conditions" },
    subtitle: {
      ar: "اتفاقية ملزمة لاستخدام منصة BMK Career Simulation",
      en: "Binding agreement for using the BMK Career Simulation platform",
    },
    sections: {
      ar: [
        { h: "1. المشغّل وقبول الشروط", body: [
          OPERATOR.ar,
          "بإنشاء حساب أو استخدام المنصة أو دفع اشتراك أو تقديم تبرع، فأنت تقر بأنك قرأت هذه الشروط وسياسة الخصوصية وسياسة عدم الاسترداد وشروط الملكية الفكرية وفهمتها ووافقت عليها موافقة صريحة وملزمة. إن لم توافق، لا تنشئ حساباً ولا تستخدم المنصة.",
          "يُسجَّل قبولك مع نسخة الشروط وتاريخه ووقته، ويُعد سجل القبول الإلكتروني دليلاً على الموافقة.",
        ]},
        { h: "2. طبيعة الخدمة", body: [
          "المنصة تدريبية لمحاكاة العمل المهني في المحاسبة والمالية والتدقيق والضرائب وما يتصل بها: شركات ومكاتب افتراضية، محاكيات برامج، مسارات وأكاديميات ومعايير، تقييمات ومقابلات تجريبية، شهادات خبرة محاكاة، مساعد ذكي، وبناء سيرة ذاتية.",
          "كل الشركات والمعاملات والمستندات والعروض والعقود والرواتب والأطراف داخل المحاكاة افتراضية للتدريب، ولا تنشئ علاقة عمل أو وكالة أو علاقة تجارية حقيقية مع أي جهة.",
        ]},
        { h: "3. الحساب", body: [
          "تلتزم بصحة بيانات التسجيل وسرية بيانات الدخول، وتتحمل مسؤولية كل نشاط يتم عبر حسابك. الحساب لشخص واحد؛ يُحظر مشاركة بيانات الدخول أو بيع الحساب أو تأجيره أو إتاحة المحتوى للغير عبره.",
          "يجوز تعليق الحساب أو إنهاؤه عند مخالفة هذه الشروط أو إساءة الاستخدام أو الغش أو انتهاك الملكية الفكرية، دون أن يترتب على ذلك أي استرداد.",
        ]},
        { h: "4. الملكية الفكرية — حماية كاملة", body: [
          "اسم BMK وBMK Career Simulation وشعارها وهويتها، وجميع المحتويات والنصوص والدروس والفيديوهات والصوتيات والرسوم وقواعد البيانات والأسئلة وبنوك التقييم والمحاكيات والبرمجيات والتصاميم وسير العمل والمواد التدريبية، ملكية فكرية حصرية للمشغّل أو مرخّصيه، ومحمية بقوانين الملكية الفكرية وحقوق المؤلف والعلامات التجارية في دولة الإمارات العربية المتحدة والاتفاقيات الدولية.",
          "يُمنع منعاً باتاً، دون إذن كتابي مسبق صريح: النسخ أو إعادة الإنتاج أو التوزيع أو النشر أو البيع أو التأجير أو الترخيص من الباطن أو الاقتباس التجاري أو إنشاء أعمال مشتقة أو استخراج البيانات أو كشط المحتوى آلياً أو الهندسة العكسية أو فك التجميع أو تجاوز وسائل الحماية أو إعادة استخدام أي جزء في منتج أو دورة أو منصة أخرى.",
          "يُمنح المستخدم ترخيصاً شخصياً محدوداً غير حصري وغير قابل للتحويل للوصول إلى المحتوى لأغراض تعلمه الشخصي فقط داخل حسابه وطوال مدة اشتراكه، ولا ينتقل إليه أي حق ملكية.",
          "يحتفظ المشغّل بحق اتخاذ جميع الإجراءات القانونية، بما فيها الإيقاف الفوري والمطالبة بالتعويض الكامل عن الأضرار المباشرة وغير المباشرة وفوات الكسب وتكاليف التقاضي، وإشعارات الإزالة لدى مزودي الاستضافة والمنصات، عند أي انتهاك.",
          "أسماء وشعارات الشركات والبرامج الخارجية المذكورة للتدريب ملك لأصحابها؛ محاكيات BMK تطوير تدريبي أصلي وليست برمجيات تلك الشركات، ولا توجد تبعية أو اعتماد أو تأييد منها.",
        ]},
        { h: "5. الشهادات والتقييمات", body: [
          "الشهادات والدرجات وسجلات الخبرة الافتراضية تثبت فقط إتمام أنشطة تدريبية داخل المنصة، وليست مؤهلات أكاديمية أو مهنية معتمدة، ولا صادرة عن أو معتمدة من أي حكومة أو جامعة أو جهة مهنية أو شركة برامج، ولا تؤهل بذاتها لوظيفة أو ترخيص أو عضوية مهنية.",
          "يُحظر تقديم شهادة BMK أو الخبرة الافتراضية على أنها عمل حقيقي أو مؤهل معتمد. الغش أو التلاعب بالتقييمات أو الشهادات أو لوحات الصدارة يؤدي إلى إلغاء النتائج وإنهاء الحساب دون استرداد.",
        ]},
        { h: "6. المساعد الذكي", body: [
          "مخرجات الذكاء الاصطناعي للتعلم فقط وقد تكون غير دقيقة أو ناقصة، وليست استشارة محاسبية أو ضريبية أو قانونية أو استثمارية مهنية. يخضع الاستخدام لحدود يومية حسب الخطة.",
          "لا تُدخل بيانات سرية للغير أو بيانات عملاء حقيقيين أو بيانات شخصية لآخرين في ميزات الذكاء الاصطناعي أو المحاكاة.",
        ]},
        { h: "7. الاشتراكات والدفع وعدم الاسترداد", body: [
          "تُعرض الأسعار والعملة ومدة الاشتراك ومزاياه وشروط التجديد قبل الدفع. بإتمام الدفع فأنت تقر بموافقتك الصريحة على بدء تقديم الخدمة الرقمية فوراً.",
          "جميع مبالغ الاشتراكات نهائية وغير قابلة للاسترداد، كلياً أو جزئياً، لأي سبب، بما في ذلك عدم الاستخدام أو الاستخدام الجزئي أو تغيير الرأي أو إلغاء الحساب أو إنهاؤه لمخالفة الشروط، وذلك إلى أقصى حد يسمح به القانون. التفاصيل في سياسة عدم الاسترداد.",
          "الإلغاء يوقف التجديد المستقبلي فقط ويستمر الوصول حتى نهاية الفترة المدفوعة، ولا ينشئ حقاً في استرداد الفترة الجارية.",
        ]},
        { h: "8. التبرعات والدعم", body: [
          "أي تبرع أو دعم مالي تقدمه طوعي ونهائي وغير قابل للاسترداد لأي سبب، ولا يمنحك ملكية أو حصة أو حق إدارة أو مقابلاً مضموناً أو مزايا إلا ما يُعلن صراحة وقت التبرع. التبرع ليس استثماراً ولا وديعة ولا قرضاً.",
          "لا يُقدَّم التبرع على أساس أنه قابل للخصم الضريبي.",
        ]},
        { h: "9. محتوى المستخدم", body: [
          "تحتفظ بملكية ما ترفعه أو تنشئه (سيرة ذاتية، مستندات، إجابات)، وتمنح المشغّل ترخيصاً غير حصري ومجانياً لاستضافته ومعالجته وتحليله فقط لتشغيل المنصة وتأمينها وتحسينها وفق سياسة الخصوصية. تقر بأن لديك الحق في رفع هذا المحتوى وأنه لا ينتهك حقوق الغير.",
        ]},
        { h: "10. الاستخدام المحظور", body: [
          "يُحظر: الغش، الوصول لحسابات أو بيانات الغير، اختراق الأمان، نشر برمجيات خبيثة أو محتوى غير قانوني، انتحال الشخصية، إغراق الخدمة أو تعطيلها، إعادة بيع الوصول، واستخدام المنصة لأي غرض غير قانوني.",
        ]},
        { h: "11. الإتاحة والمسؤولية", body: [
          "تُقدَّم المنصة كما هي لأغراض التدريب دون ضمان خدمة دون انقطاع. إلى أقصى حد يسمح به القانون، لا يتحمل المشغّل مسؤولية الخسائر غير المباشرة أو التبعية أو فوات الكسب أو قرارات اتُّخذت اعتماداً على المحاكاة أو مخرجات الذكاء الاصطناعي، ولا تتجاوز مسؤوليته الإجمالية ما دفعته فعلياً خلال الاثني عشر شهراً السابقة للمطالبة.",
          "لا شيء في هذه الشروط يحد من مسؤولية لا يجوز قانوناً الحد منها، أو يمس حقوقاً إلزامية لا يجوز التنازل عنها بموجب القانون الواجب التطبيق.",
        ]},
        { h: "12. التعديلات والإنهاء", body: [
          "يجوز تحديث هذه الشروط؛ تُنشر النسخة الجديدة بتاريخها ورقم نسختها داخل المنصة، واستمرارك في الاستخدام بعد النشر قبول لها. التعديلات الجوهرية تُعلن داخل المنصة قبل سريانها متى أمكن.",
          "يجوز للمشغّل إيقاف الخدمة أو أي جزء منها أو إنهاء حساب مخالف. إنهاء الحساب لمخالفة لا يرتب استرداداً.",
        ]},
        { h: "13. القانون الحاكم والاختصاص", body: [
          "تخضع هذه الشروط وتُفسَّر وفق قوانين دولة الإمارات العربية المتحدة. تختص محاكم دولة الإمارات العربية المتحدة بأي نزاع ينشأ عنها أو عن استخدام المنصة، دون إخلال بأي حق إلزامي للمستهلك في اللجوء لمحاكم محل إقامته حيث يفرض القانون ذلك.",
          "إذا قضي ببطلان أي بند، يبقى باقي البنود نافذاً، ويُفسَّر البند الباطل بما يحقق أقرب قصد مشروع.",
        ]},
        { h: "14. التواصل", body: [
          `للاستفسارات القانونية والملكية الفكرية: ${OPERATOR.email} أو صفحة التواصل في careersimulation.org.`,
        ]},
      ],
      en: [
        { h: "1. Operator and acceptance", body: [
          OPERATOR.en,
          "By creating an account, using the platform, paying a subscription, or making a donation, you confirm that you have read, understood, and expressly agreed to these Terms, the Privacy Policy, the No-Refund Policy, and the Intellectual Property Terms. If you do not agree, do not create an account or use the platform.",
          "Your acceptance is recorded with the terms version and its date and time; the electronic acceptance record is evidence of your agreement.",
        ]},
        { h: "2. Nature of the service", body: [
          "The platform is a training service simulating professional work in accounting, finance, audit, tax, and related fields: virtual companies and workplaces, software simulators, career paths, academies and standards, assessments and mock interviews, simulated-experience certificates, a smart assistant, and a CV builder.",
          "All companies, transactions, documents, offers, contracts, salaries, and counterparties inside simulations are fictional training material and create no real employment, agency, or commercial relationship with any party.",
        ]},
        { h: "3. Accounts", body: [
          "You must provide accurate registration information and keep your credentials confidential, and you are responsible for all activity under your account. One person per account; sharing, selling, or renting credentials or access is prohibited.",
          "Accounts may be suspended or terminated for breach of these Terms, abuse, cheating, or IP infringement, without any refund.",
        ]},
        { h: "4. Intellectual property — full protection", body: [
          "The BMK and BMK Career Simulation names, logo, and identity, and all content, texts, lessons, videos, audio, graphics, databases, questions, assessment banks, simulators, software, designs, workflows, and training materials, are the exclusive intellectual property of the operator or its licensors, protected under the intellectual-property, copyright, and trademark laws of the United Arab Emirates and applicable international treaties.",
          "Without prior express written permission, the following are strictly prohibited: copying, reproducing, distributing, publishing, selling, renting, sublicensing, commercial quotation, creating derivative works, data extraction, automated scraping, reverse engineering, decompilation, circumventing protective measures, or reusing any part in another product, course, or platform.",
          "You receive only a personal, limited, non-exclusive, non-transferable licence to access content for your own learning inside your account during your subscription. No ownership right passes to you.",
          "The operator reserves all legal remedies, including immediate suspension, full compensation for direct and indirect loss, loss of profit, and legal costs, and takedown notices to hosts and platforms, upon any infringement.",
          "Third-party company and software names and marks mentioned for training belong to their owners. BMK simulators are original training developments, not those companies' software, with no affiliation, accreditation, or endorsement.",
        ]},
        { h: "5. Certificates and assessments", body: [
          "Certificates, scores, and virtual-experience records attest only to completion of training activities inside the platform. They are not accredited academic or professional qualifications, are not issued or endorsed by any government, university, professional body, or software vendor, and do not by themselves qualify you for any job, licence, or professional membership.",
          "You must not present a BMK certificate or virtual experience as real employment or an accredited credential. Cheating or manipulating assessments, certificates, or leaderboards voids results and terminates the account without refund.",
        ]},
        { h: "6. Smart assistant (AI)", body: [
          "AI output is for learning only, may be inaccurate or incomplete, and is not professional accounting, tax, legal, or investment advice. Use is subject to daily limits by plan.",
          "Do not submit third-party confidential data, real client data, or other people's personal data into AI features or simulations.",
        ]},
        { h: "7. Subscriptions, payment, and no refunds", body: [
          "Prices, currency, subscription period, included features, and renewal terms are shown before payment. By completing payment you expressly agree that the digital service begins immediately.",
          "All subscription amounts are final and non-refundable, in whole or in part, for any reason, including non-use, partial use, change of mind, account cancellation, or termination for breach, to the maximum extent permitted by law. See the No-Refund Policy.",
          "Cancellation stops future renewal only; access continues to the end of the paid period and creates no right to a refund for the current period.",
        ]},
        { h: "8. Donations and support", body: [
          "Any donation or financial support you give is voluntary, final, and non-refundable for any reason, and grants no ownership, share, management right, guaranteed consideration, or benefits except any expressly announced at the time of donation. A donation is not an investment, deposit, or loan.",
          "Do not donate on the basis that a donation is tax-deductible.",
        ]},
        { h: "9. Your content", body: [
          "You retain ownership of content you upload or create (CV, documents, answers) and grant the operator a non-exclusive, royalty-free licence to host, process, and analyse it solely to operate, secure, and improve the platform, consistent with the Privacy Policy. You confirm you have the right to upload it and that it infringes no third-party rights.",
        ]},
        { h: "10. Prohibited use", body: [
          "Prohibited: cheating; accessing others' accounts or data; breaching security; malware or unlawful content; impersonation; flooding or disrupting the service; reselling access; and any unlawful use.",
        ]},
        { h: "11. Availability and liability", body: [
          "The platform is provided as-is for training, without a guarantee of uninterrupted service. To the maximum extent permitted by law, the operator is not liable for indirect or consequential loss, loss of profit, or decisions made in reliance on simulations or AI output, and total liability is capped at amounts you actually paid in the 12 months before a claim.",
          "Nothing in these Terms limits liability that cannot lawfully be limited or affects mandatory rights that cannot be waived under applicable law.",
        ]},
        { h: "12. Changes and termination", body: [
          "These Terms may be updated; the new version is published in the platform with its date and version number, and continued use after publication is acceptance. Material changes are announced in the platform before taking effect where practicable.",
          "The operator may discontinue the service or any part of it, or terminate an account in breach. Termination for breach creates no refund.",
        ]},
        { h: "13. Governing law and jurisdiction", body: [
          "These Terms are governed by and construed under the laws of the United Arab Emirates. The courts of the United Arab Emirates have jurisdiction over disputes arising from them or from use of the platform, without prejudice to any mandatory consumer right to sue in the courts of their place of residence where the law so requires.",
          "If any clause is held invalid, the remaining clauses stay in force and the invalid clause is read to give the closest lawful effect.",
        ]},
        { h: "14. Contact", body: [
          `Legal and IP enquiries: ${OPERATOR.email} or the contact page at careersimulation.org.`,
        ]},
      ],
    },
  },
  privacy: {
    slug: "privacy",
    title: { ar: "سياسة الخصوصية", en: "Privacy Policy" },
    subtitle: {
      ar: "كيف تُجمع بياناتك وتُستخدم وتُحمى",
      en: "How your data is collected, used, and protected",
    },
    sections: {
      ar: [
        { h: "1. المشغّل", body: [OPERATOR.ar, `للخصوصية: ${OPERATOR.email}.`] },
        { h: "2. ما نجمعه", body: [
          "بيانات الحساب (الاسم، البريد، كلمة مرور مشفرة لدى مزود المصادقة، اللغة والدولة والتفضيلات، بيانات الملف التي تضيفها)؛ بيانات التعلم (إجابات التأهيل، التقدم، نشاط المحاكاة، إجابات ودرجات التقييم والمقابلات، الشهادات، درجة الجاهزية، وسجل موافقتك على الشروط بنسختها وتوقيتها)؛ نصوص وملفات السيرة الذاتية التي ترفعها وتحليلات الذكاء الاصطناعي المستمدة منها؛ حالة الاشتراك ومراجع الدفع من مزودي الدفع عند إطلاق الخطط المدفوعة (لا نستلم ولا نخزن أرقام البطاقات كاملة أبداً)؛ بيانات تقنية (الجهاز والمتصفح وعنوان IP والسجلات)؛ ورسائلك إلينا؛ وتخزين محلي أساسي للدخول واللغة والمظهر.",
        ]},
        { h: "3. لماذا نستخدمها", body: [
          "لتقديم الخدمة وتأمينها، وتقييم التعلم وإصدار الشهادات، ومعالجة الاشتراكات والتبرعات عند إطلاقها، وتحسين المحتوى وميزات الذكاء الاصطناعي، وإرسال تحديثات الخدمة، والامتثال للقانون وإثبات الموافقات والمعاملات. التسويق بموافقتك حيث يلزم. لا نبيع البيانات الشخصية.",
        ]},
        { h: "4. معالجة الذكاء الاصطناعي", body: [
          "قد يُرسل ما تدخله في ميزات الذكاء الاصطناعي (ومنها نص السيرة الذاتية والإجابات) إلى مزودي نماذج خارجيين لإنتاج التغذية الراجعة والتحليل. لا ترسل بيانات حساسة أو سرية للغير.",
        ]},
        { h: "5. المشاركة والمعالجون", body: [
          "نشارك البيانات فقط مع معالجين لازمين للتشغيل: الاستضافة وقاعدة البيانات والمصادقة، مزودو الدفع عند إطلاق الخطط، مزودو نماذج الذكاء الاصطناعي، وإرسال البريد. الملفات العامة وصفحات التحقق من الشهادات تعرض فقط ما تختار إظهاره. قد نفصح حيث يلزم قانوناً. قد تُعالج البيانات في دول أخرى يعمل فيها معالجونا مع ضمانات مناسبة حيث تلزم.",
        ]},
        { h: "6. التحليلات وملفات الارتباط", body: [
          "التخزين الأساسي يعمل دائماً. تحليلات المنتج معطلة افتراضياً ولا تعمل إلا بتفعيلها منا وبموافقتك، ولا تتضمن بريداً أو اسماً أو محتوى سيرة ذاتية أو إجابات أو بيانات دفع. يمكنك سحب الموافقة في أي وقت فتتوقف أحداث التحليلات.",
        ]},
        { h: "7. الاحتفاظ وحقوقك", body: [
          "نحتفظ ببيانات الحساب والتعلم طوال نشاط حسابك ولفترة محدودة بعده، ما لم يلزم القانون أطول (كسجلات الدفع والموافقات). وفق القانون المعمول به، يمكنك طلب الوصول أو التصحيح أو الحذف أو التقييد أو النقل، والاعتراض على معالجة معينة، وسحب الموافقة، عبر البريد أعلاه. يمكنك أيضاً الشكوى لجهة حماية البيانات المختصة.",
        ]},
        { h: "8. الأمان والأطفال والقانون", body: [
          "نستخدم ضوابط وصول وأماناً على مستوى الصفوف وتقييماً وإصدار شهادات من جهة الخادم وخطافات دفع موقعة. لا نظام آمن تماماً؛ حافظ على سرية بيانات دخولك.",
          "المنصة غير موجهة للأطفال دون السن الذي يسمح به القانون لاستخدامها بموافقة ولي الأمر حيث تلزم، ولا نجمع بياناتهم عن علم خلاف ذلك.",
          "تخضع هذه السياسة لقوانين دولة الإمارات العربية المتحدة، دون إخلال بحقوق إلزامية في بلد إقامتك.",
        ]},
      ],
      en: [
        { h: "1. Operator", body: [OPERATOR.en, `Privacy contact: ${OPERATOR.email}.`] },
        { h: "2. What we collect", body: [
          "Account data (name, email, hashed password via our auth provider, language, country and preferences, profile details you add); learning data (onboarding answers, progress, simulation activity, assessment and interview answers and scores, certificates, readiness score, and your terms-acceptance record with version and timestamp); CV text/files you upload and AI analysis derived from them; subscription status and payment references from payment providers if paid plans launch (we never receive or store full card numbers); technical data (device/browser, IP address, logs); messages you send us; and essential local storage for login, language, and theme.",
        ]},
        { h: "3. Why we use it", body: [
          "To provide and secure the service, evaluate learning and issue certificates, process subscriptions and donations if launched, improve content and AI features, send service updates, comply with law, and evidence consents and transactions. Marketing only with consent where required. We do not sell personal data.",
        ]},
        { h: "4. AI processing", body: [
          "Content you submit to AI features (including CV text and answers) may be sent to third-party AI model providers to generate feedback and analysis. Do not submit sensitive or third-party confidential data.",
        ]},
        { h: "5. Sharing and processors", body: [
          "We share data only with processors needed to run the platform: hosting, database and authentication, payment providers when paid plans launch, AI model providers, and email delivery. Public profiles and certificate-verification pages show only what you choose to make public. We may disclose where legally required. Data may be processed in other countries where our processors operate, with appropriate safeguards where required.",
        ]},
        { h: "6. Analytics and cookies", body: [
          "Essential storage is always used. Product analytics is disabled by default and runs only if enabled by us and you grant consent; events contain no email, name, CV content, answers, or payment details. You may withdraw consent at any time, after which analytics events stop.",
        ]},
        { h: "7. Retention and your rights", body: [
          "We keep account and learning data while your account is active and for a limited period afterwards, unless law requires longer (for example payment and consent records). Subject to applicable law, you may request access, correction, deletion, restriction, or portability, object to certain processing, and withdraw consent, via the email above. You may also complain to your data-protection authority.",
        ]},
        { h: "8. Security, children, and law", body: [
          "We use access controls, row-level security, server-side grading and certificate issuance, and signed payment webhooks. No system is perfectly secure; keep your credentials confidential.",
          "The platform is not directed at children below the age at which they may lawfully use it with parental consent where required, and we do not knowingly collect their data otherwise.",
          "This policy is governed by the laws of the United Arab Emirates, without prejudice to mandatory rights in your country of residence.",
        ]},
      ],
    },
  },
  "refund-policy": {
    slug: "refund-policy",
    title: { ar: "سياسة عدم الاسترداد", en: "No-Refund Policy" },
    subtitle: {
      ar: "الاشتراكات والتبرعات نهائية وغير قابلة للاسترداد",
      en: "Subscriptions and donations are final and non-refundable",
    },
    sections: {
      ar: [
        { h: "1. القاعدة العامة", body: [
          OPERATOR.ar,
          "جميع مبالغ الاشتراكات والتبرعات والدعم المالي المدفوعة عبر المنصة أو بسببها نهائية وغير قابلة للاسترداد، كلياً أو جزئياً، لأي سبب كان، وذلك إلى أقصى حد يسمح به القانون الواجب التطبيق.",
          "بإتمام الدفع فأنت تقر صراحة بأنك قرأت هذه السياسة ووافقت عليها قبل الدفع، وبأن الخدمة الرقمية تبدأ فوراً بطلبك وموافقتك.",
        ]},
        { h: "2. الاشتراكات", body: [
          "لا استرداد عند: عدم الاستخدام أو الاستخدام الجزئي، تغيير الرأي، عدم تحقيق نتيجة وظيفية أو امتحانية، إلغاء الحساب بطلبك، تعليق الحساب أو إنهاؤه لمخالفة الشروط أو الغش أو انتهاك الملكية الفكرية، أو انتهاء الفترة المدفوعة دون تجديد.",
          "الإلغاء يوقف التجديد المستقبلي فقط، ويستمر الوصول حتى نهاية الفترة المدفوعة، ولا ينشئ حقاً في استرداد الفترة الجارية أو أي جزء منها.",
          "أي فترة تجريبية أو عرض ترويجي لا ينشئ حق استرداد ما لم يُعلن صراحة خلاف ذلك كتابة وقت الشراء.",
        ]},
        { h: "3. التبرعات والدعم", body: [
          "التبرع طوعي ونهائي وغير قابل للاسترداد لأي سبب، ولا يمنح ملكية أو حصة أو حق إدارة أو مقابلاً مضموناً. التبرع ليس استثماراً أو وديعة أو قرضاً ولا يُقدَّم على أنه قابل للخصم الضريبي.",
        ]},
        { h: "4. الاستثناءات الضيقة", body: [
          "لا يُنظر في أي استرداد إلا في حالتين فقط: (أ) خصم مكرر أو مبلغ خاطئ مثبت بخطأ تقني من جهتنا، فيُرد الفرق الخاطئ فقط؛ (ب) حق إلزامي لا يجوز التنازل عنه يفرضه قانون واجب التطبيق على حالتك تحديداً، فيُطبق في أضيق حدوده القانونية.",
          "تعطل مؤقت أو صيانة أو انقطاع مزود خارجي لا ينشئ حق استرداد؛ ويجوز للمشغّل، دون التزام، تمديد الوصول تعويضاً عن تعطل جوهري طويل بخطئه المباشر.",
        ]},
        { h: "5. الاعتراض على الخصم وإساءة الاستخدام", body: [
          "الاعتراض المصرفي على خصم صحيح وافقْتَ عليه (chargeback) إخلال بهذه السياسة؛ يجوز إيقاف الحساب فوراً والمطالبة بالمبلغ والرسوم والتكاليف المترتبة.",
          "طلبات الاسترداد المسيئة أو الاحتيالية تُرفض، ويجوز إنهاء الحساب المرتبط بها دون استرداد.",
        ]},
        { h: "6. خطط المؤسسات", body: [
          "اشتراكات المؤسسات والجهات تخضع لشروط الطلب المتفق عليها كتابة، فإن لم توجد طبقت هذه السياسة، ولا استرداد لمقاعد غير مستخدمة.",
        ]},
        { h: "7. التواصل والقانون", body: [
          `لأي استفسار عن خصم: ${OPERATOR.email} من بريد حسابك مع مرجع العملية. تخضع هذه السياسة لقوانين دولة الإمارات العربية المتحدة واختصاص محاكمها، دون إخلال بحق إلزامي للمستهلك حيث يفرضه القانون.`,
        ]},
      ],
      en: [
        { h: "1. General rule", body: [
          OPERATOR.en,
          "All subscription, donation, and financial-support amounts paid through or because of the platform are final and non-refundable, in whole or in part, for any reason, to the maximum extent permitted by applicable law.",
          "By completing payment you expressly confirm that you read and agreed to this policy before paying, and that the digital service begins immediately at your request and with your consent.",
        ]},
        { h: "2. Subscriptions", body: [
          "No refund for: non-use or partial use; change of mind; not achieving a job or exam outcome; cancelling your account; suspension or termination for breach, cheating, or IP infringement; or expiry of the paid period without renewal.",
          "Cancellation stops future renewal only; access continues to the end of the paid period and creates no right to a refund of the current period or any part of it.",
          "Any trial or promotion creates no refund right unless expressly stated otherwise in writing at purchase.",
        ]},
        { h: "3. Donations and support", body: [
          "A donation is voluntary, final, and non-refundable for any reason, and grants no ownership, share, management right, or guaranteed consideration. A donation is not an investment, deposit, or loan and is not offered as tax-deductible.",
        ]},
        { h: "4. Narrow exceptions", body: [
          "A refund is considered only in two cases: (a) a proven duplicate charge or wrong amount caused by our technical error, in which case only the erroneous difference is returned; (b) a mandatory, non-waivable right imposed by law applicable to your specific case, applied within its narrowest legal limits.",
          "Temporary outage, maintenance, or third-party provider interruption creates no refund right; the operator may, without obligation, extend access for a long material outage directly caused by it.",
        ]},
        { h: "5. Chargebacks and abuse", body: [
          "A bank chargeback of a correct charge you agreed to breaches this policy; the account may be suspended immediately and the amount, fees, and resulting costs claimed.",
          "Abusive or fraudulent refund requests are refused, and the associated account may be terminated without refund.",
        ]},
        { h: "6. Organization plans", body: [
          "Organization subscriptions follow the order terms agreed in writing; if none were agreed, this policy applies. Unused seats are not refundable.",
        ]},
        { h: "7. Contact and law", body: [
          `Charge enquiries: ${OPERATOR.email} from your account email with the transaction reference. This policy is governed by the laws of the United Arab Emirates and the jurisdiction of its courts, without prejudice to any mandatory consumer right where the law imposes one.`,
        ]},
      ],
    },
  },
};
