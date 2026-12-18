export type Lang = "ar" | "en";

const _translations = {
  ar: {
    site: {
      name: "محاكاة المسارات المهنية BMK",
      tagline: "من التعلم إلى الخبرة المهنية",
      taglineEn: "From Learning to Professional Experience",
    },
    nav: {
      home: "الرئيسية",
      about: "عن المنصة",
      paths: "المسارات المهنية",
      academies: "الأكاديميات",
      simulation: "بيئات المحاكاة",
      assessment: "التقييم والشهادات",
      jobs: "سوق الوظائف",
      library: "المكتبة المعرفية",
      organizations: "للمؤسسات",
      contact: "تواصل معنا",
      ip: "شروط الملكية الفكرية",
      cta: "ابدأ الآن",
    },
    home: {
      heroEyebrow: "المنصة العربية الأولى للمحاكاة المهنية",
      heroTitle: "تدرّب داخل شركات افتراضية واكتسب خبرة محاسبية حقيقية",
      heroSubtitle:
        "BMK تسد الفجوة بين التعليم الأكاديمي وسوق العمل من خلال محاكاة واقعية للأنظمة المحاسبية والمالية والضرائب والتدقيق.",
      ctaPrimary: "اكتشف المسارات المهنية",
      ctaSecondary: "تعرّف على بيئات المحاكاة",
      statsTitle: "منظومة تدريب متكاملة",
      stats: [
        { value: "18+", label: "مساراً مهنياً" },
        { value: "6", label: "قطاعات محاكاة" },
        { value: "IFRS / IPSAS", label: "أكاديميتان متخصصتان" },
        { value: "100%", label: "تطبيق عملي" },
      ],
      problemTitle: "المشكلة التي نعالجها",
      problemSubtitle:
        "آلاف الطلاب والمحاسبين يواجهون فجوة حقيقية بين ما تعلموه وما يطلبه سوق العمل.",
      problems: [
        "الاعتماد على التعليم النظري وقلّة التطبيق العملي.",
        "ضعف الخبرة المطلوبة للحصول على وظيفة.",
        "محدودية المعرفة بالأنظمة المحاسبية وERP.",
        "صعوبة فهم وتطبيق معايير IFRS و IPSAS.",
        "ضعف الاستعداد للمقابلات الوظيفية.",
        "محدودية فرص التدريب العملي الحقيقي.",
      ],
      solutionTitle: "الحل: تعلّم بالممارسة",
      solutionText:
        "بيئة تدريب متكاملة تسمح لك بالعمل داخل شركات افتراضية وأنظمة محاسبية تحاكي الواقع، مع تدرّج من التعلم النظري إلى التطبيق العملي ثم التقييم المهني وإصدار شهادة وخبرة افتراضية قابلة للإثبات.",
      pillars: [
        {
          title: "محاكاة واقعية",
          text: "شركات افتراضية بقطاعات متنوعة وعمليات يومية فعلية.",
        },
        {
          title: "مسارات مهنية",
          text: "اختر تخصصك وامضِ من المبتدئ إلى المحترف خطوة بخطوة.",
        },
        {
          title: "أكاديميات معايير",
          text: "IFRS و IPSAS بشرح مبسّط وتطبيقات داخل النظام.",
        },
        {
          title: "خبرة قابلة للقياس",
          text: "سجل مهني رقمي يعكس مستواك الفعلي ويصدر مع الشهادات.",
        },
      ],
      audienceTitle: "من تخدم المنصة؟",
      individuals: "الأفراد",
      individualsList: [
        "طلاب المحاسبة والمالية",
        "الخريجون الجدد",
        "المحاسبون المبتدئون",
        "الراغبون في تغيير التخصص",
        "الباحثون عن عمل",
      ],
      organizations: "المؤسسات",
      organizationsList: [
        "الشركات ومكاتب التدقيق",
        "الجامعات والمعاهد المهنية",
        "الجهات الحكومية",
        "برامج التأهيل المؤسسي",
      ],
      finalCtaTitle: "ابدأ رحلتك من التعلم إلى الخبرة المهنية",
      finalCtaText:
        "انضم إلى منظومة رقمية متكاملة تجعلك جاهزاً لسوق العمل من خلال التعلم والتطبيق والمحاكاة والتقييم المستمر.",
      contactTitle: "تواصل معنا",
      contactSubtitle: "نحن هنا لمساعدتك والإجابة على استفساراتك.",
      contactEmailLabel: "البريد الإلكتروني",
      contactEmail: "info@careersimulation.org",
      contactPhoneLabel: "الهاتف / واتساب",
      contactPhone: "00971559276944",
      contactWhatsapp: "تواصل عبر واتساب",
    },
    about: {
      title: "عن BMK",
      intro:
        "منصة رقمية متخصصة تسد الفجوة بين التعليم الأكاديمي ومتطلبات سوق العمل في مجالات المحاسبة والمالية والتدقيق والضرائب والمشتريات والأنظمة المالية. نعتمد على مفهوم \"التعلم بالممارسة\" من خلال بيئات محاكاة واقعية وشركات افتراضية وأنظمة محاسبية تفاعلية ومسارات مهنية متخصصة.",
      vision: "الرؤية",
      visionText:
        "أن تصبح BMK المرجع المهني الأول في العالم العربي لتطوير وتأهيل الكفاءات المحاسبية والمالية من خلال التدريب العملي والمحاكاة الذكية وربط التعلم بمتطلبات سوق العمل.",
      mission: "الرسالة",
      missionText:
        "تمكين الأفراد من اكتساب المهارات والخبرات العملية المطلوبة للنجاح المهني، من خلال بيئة تدريبية تفاعلية تحاكي الواقع وتجمع بين المعرفة الأكاديمية والتطبيق العملي.",
      valueTitle: "القيمة المضافة",
      valueText:
        "لا نقدّم محتوى تعليمياً فقط، بل تجربة مهنية متكاملة تجعل المستخدم يعيش بيئة العمل الحقيقية ويكتسب خبرة عملية قابلة للقياس والتقييم. الهدف النهائي هو تحويل الطالب أو الخريج أو المحاسب المبتدئ إلى محترف جاهز لسوق العمل.",
    },
    paths: {
      title: "المسارات المهنية",
      subtitle:
        "نعتمد على مفهوم Career Paths بدلاً من الدورات التقليدية — اختر مسارك واتبع التوجيه خطوة بخطوة حتى الاحتراف.",
      accountingTitle: "المسارات المحاسبية",
      financialTitle: "المسارات المالية والإدارية",
      accounting: [
        { name: "محاسب مبتدئ", level: "Entry" },
        { name: "محاسب عام", level: "Core" },
        { name: "محاسب المدفوعات", level: "Specialist" },
        { name: "محاسب المقبوضات", level: "Specialist" },
        { name: "محاسب الرواتب", level: "Specialist" },
        { name: "محاسب الضرائب", level: "Specialist" },
        { name: "محاسب الأصول الثابتة", level: "Specialist" },
        { name: "محاسب المخزون", level: "Specialist" },
        { name: "محاسب البنوك والخزينة", level: "Specialist" },
        { name: "رئيس حسابات", level: "Senior" },
        { name: "مدير مالي", level: "Manager" },
        { name: "مدير مالي تنفيذي CFO", level: "Executive" },
      ],
      financial: [
        { name: "محلل مالي", level: "Specialist" },
        { name: "موظف مشتريات", level: "Specialist" },
        { name: "مسؤول مخازن", level: "Specialist" },
        { name: "مسؤول عقود", level: "Specialist" },
        { name: "مسؤول موازنات", level: "Specialist" },
        { name: "موظف موارد بشرية", level: "Specialist" },
      ],
    },
    academies: {
      title: "أكاديمية المعايير الدولية",
      subtitle:
        "شرح مبسّط وتطبيقي للمعايير المهنية مع أمثلة عملية واختبارات تقييم وتطبيقات داخل النظام. يختلف عمق الشرح من معيار لآخر: أغلب المعايير تشمل النطاق والقياس وأمثلة، وبعضها ملخصات مركزة يجري تعميقها تباعاً.",
      ifrsTitle: "أكاديمية IFRS",
      ifrsText:
        "تغطية لمعايير التقارير المالية الدولية (41 مدخلاً تعليمياً شاملاً الإطار المفاهيمي) بشرح تطبيقي يختلف عمقه بحسب المعيار، أمثلة عملية، اختبارات تقييم، وتطبيقات داخل بيئة المحاكاة.",
      ifrsFeatures: [
        "شرح تطبيقي بعمق متفاوت بحسب المعيار",
        "أمثلة عملية وحالات تدريبية",
        "اختبارات تقييم تفصيلية",
        "تطبيق المعايير داخل النظام",
      ],
      ipsasTitle: "أكاديمية IPSAS",
      ipsasText:
        "معايير المحاسبة الدولية للقطاع العام مع تركيز على المحاسبة الحكومية والتقارير المالية والموازنات وإدارة الأصول الحكومية.",
      ipsasFeatures: [
        "المحاسبة الحكومية",
        "التقارير المالية الحكومية",
        "إعداد الموازنات",
        "إدارة الأصول الحكومية",
        "المعاملات الخاصة بالقطاع العام",
      ],
    },
    simulation: {
      title: "بيئات المحاكاة العملية",
      subtitle:
        "العنصر الأساسي في المنصة — تدرّب داخل شركات افتراضية تمثل قطاعات مختلفة وتؤدي مهامك اليومية كموظف فعلي.",
      sectorsTitle: "قطاعات الشركات الافتراضية",
      sectors: [
        "شركة تجارية",
        "شركة خدمات",
        "شركة تصنيع",
        "شركة مقاولات",
        "شركة توزيع",
        "مؤسسة حكومية",
      ],
      labs: [
        {
          title: "محاكاة العمليات المحاسبية",
          items: [
            "تسجيل القيود",
            "إدارة العملاء والموردين",
            "إدارة المخزون والأصول الثابتة",
            "معالجة الرواتب",
            "التسويات البنكية",
            "الإقفالات الشهرية وإعداد القوائم المالية",
          ],
        },
        {
          title: "محاكاة الأنظمة المحاسبية و ERP",
          items: [
            "إنشاء الشركات وإعداد الحسابات",
            "تسجيل المعاملات وإعداد التقارير",
            "إدارة العمليات المالية الكاملة",
            "محاكي تدريبي خاص بالمنصة بدون الحاجة للأنظمة الأصلية",
          ],
        },
        {
          title: "مختبر Excel و Power BI",
          items: [
            "Excel للمحاسبين والتحليل المالي",
            "Power Query و Pivot Tables",
            "Dashboards تفاعلية",
            "Power BI لإعداد التقارير",
          ],
        },
        {
          title: "مختبر الضرائب",
          items: [
            "ضريبة القيمة المضافة",
            "ضريبة الشركات",
            "الضرائب غير المباشرة",
            "إعداد الإقرارات الضريبية",
            "الفحص الضريبي",
          ],
        },
        {
          title: "محاكاة التدقيق والمراجعة",
          items: [
            "مراجعة الحسابات وتحليل الأخطاء",
            "اختبار الضوابط والمطابقات البنكية",
            "إعداد أوراق العمل",
            "إصدار تقارير التدقيق",
          ],
        },
        {
          title: "محاكاة المقابلات الوظيفية بالذكاء الاصطناعي",
          items: [
            "أسئلة محاسبية وفنية",
            "أسئلة IFRS و Excel",
            "أسئلة الأنظمة المحاسبية",
            "تقييم تفصيلي للأداء",
          ],
        },
      ],
    },
    assessment: {
      title: "التقييم والخبرة الافتراضية والشهادات",
      subtitle:
        "نظام متكامل يقيس مستواك باستمرار، ويمنحك سجلاً مهنياً رقمياً قابلاً للقياس والإثبات.",
      assessmentTitle: "نظام التقييم المهني",
      assessmentText:
        "قياس مستمر لمستواك في المحاسبة والمعايير الدولية والضرائب و Excel والأنظمة المحاسبية والتحليل المالي، مع خطة تطوير مهنية مخصصة لكل مستخدم.",
      experienceTitle: "نظام الخبرة الافتراضية",
      experienceText:
        "خبرة عملية رقمية قابلة للقياس — عدد القيود المنفذة، الفواتير المعالجة، عمليات الإقفال، حالات IFRS المنجزة، وساعات المحاكاة. سجل مهني يعكس مستواك الفعلي.",
      certsTitle: "الشهادات الرقمية (ليست اعتماداً خارجياً)",
      certs: [
        "شهادات إتمام المسارات",
        "شهادات المهارات",
        "شهادات التخصص",
        "تقارير الأداء التفصيلية",
        "سجل الخبرة الافتراضية",
        "شهادة رقمية من BMK توثّق إنجاز المحاكاة وقابلة للتحقق على المنصة، وليست اعتماداً مهنياً خارجياً",
      ],
    },
    jobs: {
      title: "سوق الوظائف",
      subtitle:
        "شواغر افتراضية تدريبية داخل شركات محاكاة، وروابط بحث في وظائف خارجية. ربط الشركات الحقيقية بالمستخدمين بناءً على الأداء هدف مستقبلي يجري بناؤه، ولا يوجد ضمان توظيف.",
      employerSees: "ما يوثّقه سجل أدائك (ويُعرض لأصحاب العمل عند إطلاق الربط المؤسسي):",
      list: [
        "المهارات المكتسبة فعلياً",
        "نتائج الاختبارات",
        "ساعات التدريب",
        "الإنجازات العملية",
        "مستوى الكفاءة الموثّق",
      ],
      tagline: "خبرة افتراضية موثّقة بالأداء، لا بالورق — دون ضمان توظيف فعلي.",
    },
    organizations: {
      title: "للمؤسسات",
      subtitle:
        "حلول مخصصة للشركات والجامعات والمعاهد والجهات الحكومية لتأهيل الكوادر المحاسبية والمالية.",
      audienceTitle: "الجهات المستفيدة",
      audience: [
        "الشركات",
        "مكاتب المحاسبة والتدقيق",
        "الجامعات",
        "المعاهد المهنية",
        "الجهات الحكومية",
      ],
      revenueTitle: "الوصول خلال الإطلاق",
      revenue: [
        "المنصة مجانية خلال الإطلاق الحالي — دون اشتراك أو بطاقة دفع",
        "برامج تجريبية مؤسسية (Pilot) للجامعات والمعاهد ومراكز التدريب بالاتفاق",
        "برامج تدريب مؤسسي مخصصة عند الطلب",
        "سنعلن أسعار الاشتراكات عند اعتماد إطلاقها",
      ],
      cta: "اطلب برنامجاً تجريبياً مؤسسياً",
    },
    contact: {
      title: "تواصل معنا",
      subtitle: "نسعد بتلقي استفساراتك وطلبات التعاون.",
      name: "الاسم",
      email: "البريد الإلكتروني",
      organization: "الجهة (اختياري)",
      message: "رسالتك",
      send: "إرسال",
      note: "سنستخدم بياناتك فقط للرد على طلبك.",
    },
    footer: {
      rights: "جميع الحقوق محفوظة",
      sections: "أقسام المنصة",
      company: "محاكاة المسارات المهنية BMK",
    },
  },
  en: {
    site: {
      name: "BMK Enterprise Career Simulation Platform",
      tagline: "From Learning to Professional Experience",
      taglineEn: "From Learning to Professional Experience",
    },
    nav: {
      home: "Home",
      about: "About",
      paths: "Career Paths",
      academies: "Academies",
      simulation: "Simulation",
      assessment: "Assessment",
      jobs: "Job Market",
      library: "Knowledge Library",
      organizations: "For Organizations",
      contact: "Contact",
      ip: "Intellectual Property",
      cta: "Get Started",
    },
    home: {
      heroEyebrow: "The leading Arab platform for professional accounting simulation",
      heroTitle: "Train inside virtual companies and gain real accounting experience",
      heroSubtitle:
        "BMK bridges the gap between academic education and the job market through realistic simulation of accounting, finance, tax and audit systems.",
      ctaPrimary: "Explore career paths",
      ctaSecondary: "See simulation labs",
      statsTitle: "A complete training ecosystem",
      stats: [
        { value: "18+", label: "Career paths" },
        { value: "6", label: "Simulated sectors" },
        { value: "IFRS / IPSAS", label: "Two specialised academies" },
        { value: "100%", label: "Hands-on application" },
      ],
      problemTitle: "The problem we solve",
      problemSubtitle:
        "Thousands of students and accountants face a real gap between what they learned and what the market demands.",
      problems: [
        "Heavy reliance on theory with little practice.",
        "Lack of the experience required to land a job.",
        "Limited exposure to accounting systems and ERPs.",
        "Difficulty understanding and applying IFRS and IPSAS.",
        "Poor preparation for job interviews.",
        "Few opportunities for real practical training.",
      ],
      solutionTitle: "The solution: learn by doing",
      solutionText:
        "An integrated training environment where you work inside virtual companies and accounting systems that mirror reality — progressing from theory to practice, then professional assessment and a verifiable virtual-experience certificate.",
      pillars: [
        {
          title: "Realistic simulation",
          text: "Virtual companies across sectors with real daily operations.",
        },
        {
          title: "Career paths",
          text: "Pick your specialty and move from entry to expert, step by step.",
        },
        {
          title: "Standards academies",
          text: "IFRS and IPSAS, simplified and applied inside the system.",
        },
        {
          title: "Measurable experience",
          text: "A digital professional record that reflects your real level.",
        },
      ],
      audienceTitle: "Who is it for?",
      individuals: "Individuals",
      individualsList: [
        "Accounting and finance students",
        "Fresh graduates",
        "Junior accountants",
        "Career switchers",
        "Job seekers",
      ],
      organizations: "Organizations",
      organizationsList: [
        "Companies and audit firms",
        "Universities and vocational institutes",
        "Government entities",
        "Corporate training programs",
      ],
      finalCtaTitle: "Start your journey from learning to professional experience",
      finalCtaText:
        "Join a complete digital ecosystem that makes you job-ready through learning, practice, simulation and continuous assessment.",
      contactTitle: "Contact Us",
      contactSubtitle: "We are here to help and answer your questions.",
      contactEmailLabel: "Email",
      contactEmail: "info@careersimulation.org",
      contactPhoneLabel: "Phone / WhatsApp",
      contactPhone: "00971559276944",
      contactWhatsapp: "Contact via WhatsApp",
    },
    about: {
      title: "About BMK",
      intro:
        "A specialised digital platform that bridges academic education and the job market in accounting, finance, audit, tax, procurement and financial systems. We rely on learning-by-doing through realistic simulation environments, virtual companies, interactive accounting systems and specialised career paths.",
      vision: "Vision",
      visionText:
        "To become the leading professional reference in the Arab world for developing accounting and finance talent through practical training, smart simulation and market-aligned learning.",
      mission: "Mission",
      missionText:
        "Empowering individuals to acquire the practical skills and experience needed for professional success through an interactive training environment that mirrors reality.",
      valueTitle: "Our added value",
      valueText:
        "We don't only deliver content — we deliver an integrated professional experience that puts the user inside a real workplace and produces measurable, evaluable experience. The end goal: turning a student, graduate or junior accountant into a market-ready professional.",
    },
    paths: {
      title: "Career Paths",
      subtitle:
        "We use Career Paths instead of traditional courses — pick yours and follow guided steps all the way to mastery.",
      accountingTitle: "Accounting paths",
      financialTitle: "Finance & Administrative paths",
      accounting: [
        { name: "Junior Accountant", level: "Entry" },
        { name: "General Accountant", level: "Core" },
        { name: "Payables Accountant", level: "Specialist" },
        { name: "Receivables Accountant", level: "Specialist" },
        { name: "Payroll Accountant", level: "Specialist" },
        { name: "Tax Accountant", level: "Specialist" },
        { name: "Fixed Assets Accountant", level: "Specialist" },
        { name: "Inventory Accountant", level: "Specialist" },
        { name: "Bank & Treasury Accountant", level: "Specialist" },
        { name: "Chief Accountant", level: "Senior" },
        { name: "Finance Manager", level: "Manager" },
        { name: "CFO", level: "Executive" },
      ],
      financial: [
        { name: "Financial Analyst", level: "Specialist" },
        { name: "Procurement Officer", level: "Specialist" },
        { name: "Warehouse Officer", level: "Specialist" },
        { name: "Contracts Officer", level: "Specialist" },
        { name: "Budget Officer", level: "Specialist" },
        { name: "HR Officer", level: "Specialist" },
      ],
    },
    academies: {
      title: "International Standards Academies",
      subtitle:
        "Simplified, applied teaching of professional standards with worked examples, assessments and in-system practice. Depth varies by standard: most include scope, measurement and examples; some are focused summaries being deepened over time.",
      ifrsTitle: "IFRS Academy",
      ifrsText:
        "Coverage of International Financial Reporting Standards (41 learning entries including the Conceptual Framework) with applied explanations whose depth varies by standard, practical examples, assessments and in-system application.",
      ifrsFeatures: [
        "Applied walkthroughs, depth varies by standard",
        "Practical examples and training cases",
        "Detailed assessments",
        "Applying standards inside the system",
      ],
      ipsasTitle: "IPSAS Academy",
      ipsasText:
        "International public sector accounting standards focused on government accounting, financial reporting, budgets and public-sector asset management.",
      ipsasFeatures: [
        "Government accounting",
        "Government financial reporting",
        "Budget preparation",
        "Government asset management",
        "Public-sector transactions",
      ],
    },
    simulation: {
      title: "Practical Simulation Environments",
      subtitle:
        "The heart of the platform — train inside virtual companies across sectors and perform daily tasks as if you were a real employee.",
      sectorsTitle: "Virtual company sectors",
      sectors: [
        "Trading company",
        "Services company",
        "Manufacturing company",
        "Construction company",
        "Distribution company",
        "Government entity",
      ],
      labs: [
        {
          title: "Accounting operations simulation",
          items: [
            "Recording journal entries",
            "Customer and vendor management",
            "Inventory and fixed assets",
            "Payroll processing",
            "Bank reconciliations",
            "Monthly closing and financial statements",
          ],
        },
        {
          title: "Accounting systems & ERP simulation",
          items: [
            "Creating companies and chart of accounts",
            "Recording transactions and producing reports",
            "End-to-end financial operations",
            "Built-in training simulator — no original system required",
          ],
        },
        {
          title: "Excel & Power BI lab",
          items: [
            "Excel for accountants and financial analysis",
            "Power Query and Pivot Tables",
            "Interactive dashboards",
            "Power BI reporting",
          ],
        },
        {
          title: "Tax lab",
          items: [
            "Value Added Tax",
            "Corporate income tax",
            "Indirect taxes",
            "Tax return preparation",
            "Tax audit",
          ],
        },
        {
          title: "Audit & assurance simulation",
          items: [
            "Account review and error analysis",
            "Control testing and reconciliations",
            "Workpaper preparation",
            "Audit report issuance",
          ],
        },
        {
          title: "AI-powered interview simulation",
          items: [
            "Accounting and technical questions",
            "IFRS and Excel questions",
            "Accounting systems questions",
            "Detailed performance evaluation",
          ],
        },
      ],
    },
    assessment: {
      title: "Assessment, Virtual Experience & Certificates",
      subtitle:
        "An integrated system that continuously measures your level and gives you a verifiable digital professional record.",
      assessmentTitle: "Professional assessment system",
      assessmentText:
        "Continuous measurement across accounting, international standards, tax, Excel, accounting systems and financial analysis — with a personalised development plan for every user.",
      experienceTitle: "Virtual experience system",
      experienceText:
        "Measurable digital experience — entries posted, invoices processed, closing cycles, IFRS cases completed and simulation hours. A professional record that reflects your real level.",
      certsTitle: "Digital certificates (not external accreditation)",
      certs: [
        "Path completion certificates",
        "Skill certificates",
        "Specialisation certificates",
        "Detailed performance reports",
        "Virtual experience transcript",
        "A BMK digital certificate documenting simulated achievement, verifiable on the platform — not external professional accreditation",
      ],
    },
    jobs: {
      title: "Job Market",
      subtitle:
        "Virtual training vacancies inside simulated companies, plus external job-search links. Connecting real companies with users based on performance is a future goal being built — there is no guarantee of employment.",
      employerSees: "What your performance record documents (shown to employers once institutional matching launches):",
      list: [
        "Skills genuinely acquired",
        "Assessment results",
        "Training hours",
        "Practical achievements",
        "Documented competency level",
      ],
      tagline: "Virtual experience documented by performance, not paper — with no guarantee of actual employment.",
    },
    organizations: {
      title: "For Organizations",
      subtitle:
        "Tailored solutions for companies, universities, institutes and government entities to qualify accounting and finance talent.",
      audienceTitle: "Who we serve",
      audience: [
        "Companies",
        "Accounting & audit firms",
        "Universities",
        "Vocational institutes",
        "Government entities",
      ],
      revenueTitle: "Access during launch",
      revenue: [
        "Free during the current launch — no subscription or payment card",
        "Institutional pilot programmes for universities, institutes and training centres by agreement",
        "Custom corporate training programmes on request",
        "Subscription pricing will be announced when its launch is approved",
      ],
      cta: "Request an institutional pilot",
    },
    contact: {
      title: "Contact Us",
      subtitle: "We'd love to hear from you.",
      name: "Name",
      email: "Email",
      organization: "Organization (optional)",
      message: "Your message",
      send: "Send",
      note: "We'll only use your details to respond to your request.",
    },
    footer: {
      rights: "All rights reserved",
      sections: "Platform sections",
      company: "BMK Enterprise Career Simulation Platform",
    },
  },
} as const;

export type Translations = (typeof _translations)["ar"];
export const translations: Record<Lang, Translations> = _translations as unknown as Record<Lang, Translations>;

