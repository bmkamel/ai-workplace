/**
 * Public IFRS / IPSAS lesson pages — bilingual, indexable.
 * Built strictly from the platform's own academy training material.
 */
import type { LibraryArticle } from "./library";

export const STANDARDS_LESSONS: LibraryArticle[] = [
  {
    slug: "ifrs-9-expected-credit-loss-lesson",
    kind: "course",
    updated: "2026-09-17",
    category: { ar: "معايير IFRS", en: "IFRS standards" },
    title: {
      ar: "درس IFRS 9: الخسائر الائتمانية المتوقعة خطوة بخطوة",
      en: "IFRS 9 Lesson: Expected Credit Loss Step by Step",
    },
    description: {
      ar: "درس عملي في IFRS 9 يشرح مراحل الخسارة الائتمانية المتوقعة ومصفوفة المخصص وقيود الإثبات بالعربية والإنجليزية.",
      en: "A practical IFRS 9 lesson covering expected credit loss stages, the provision matrix and the journal entries, in Arabic and English.",
    },
    intro: {
      ar: "IFRS 9 نقل المحاسبة من «الخسارة المتحققة» إلى «الخسارة المتوقعة»: لا تنتظر تعثر العميل حتى تعترف بالمخصص، بل تقدّر الخسارة منذ الاعتراف الأولي. هذا الدرس يشرح المنطق ثم يطبّقه على ذمم تجارية بمصفوفة مخصص.",
      en: "IFRS 9 moved accounting from incurred loss to expected loss: you do not wait for a customer to default before recognising a provision, you estimate it from initial recognition. This lesson explains the logic and then applies it to trade receivables using a provision matrix.",
    },
    blocks: {
      ar: [
        {
          h: "١. المراحل الثلاث للخسارة الائتمانية",
          list: [
            "المرحلة الأولى: لا توجد زيادة جوهرية في مخاطر الائتمان — تُحتسب خسارة 12 شهرًا.",
            "المرحلة الثانية: زيادة جوهرية في المخاطر بدون انخفاض في القيمة — خسارة العمر الكامل.",
            "المرحلة الثالثة: انخفاض فعلي في القيمة الائتمانية — خسارة العمر الكامل مع احتساب الفائدة على صافي القيمة الدفترية.",
          ],
        },
        {
          h: "٢. النهج المبسّط للذمم التجارية",
          p: [
            "للذمم التجارية وأصول العقود يسمح المعيار بالنهج المبسّط: خسارة العمر الكامل مباشرة دون تتبع المراحل، وهو الأسلوب المستخدم في أغلب الشركات التجارية.",
            "الأداة العملية هي مصفوفة المخصص: تقسيم الأرصدة حسب أعمار الديون ثم تطبيق نسبة خسارة تاريخية معدّلة بالتوقعات المستقبلية.",
          ],
        },
        {
          h: "٣. مثال مصفوفة المخصص",
          table: {
            head: ["فئة العمر", "الرصيد", "نسبة الخسارة", "المخصص"],
            rows: [
              ["غير مستحق", "500,000", "0.5%", "2,500"],
              ["1–30 يومًا", "200,000", "2%", "4,000"],
              ["31–90 يومًا", "120,000", "8%", "9,600"],
              ["أكثر من 90 يومًا", "80,000", "25%", "20,000"],
              ["الإجمالي", "900,000", "—", "36,100"],
            ],
          },
        },
        {
          h: "٤. قيد إثبات المخصص",
          table: {
            head: ["الحساب", "مدين", "دائن"],
            rows: [
              ["مصروف خسائر ائتمانية متوقعة", "36,100", "—"],
              ["مخصص خسائر ائتمانية (مقابل الذمم)", "—", "36,100"],
            ],
          },
        },
        {
          h: "٥. الأخطاء الشائعة",
          list: [
            "استخدام نسبة مخصص ثابتة كل سنة دون مراجعة سلوك التحصيل الفعلي.",
            "إهمال تعديل النسب التاريخية بالمعلومات المستقبلية (حالة القطاع أو العميل).",
            "شطب الدين من الذمم دون استنفاد المخصص المكوّن أولًا.",
          ],
        },
      ],
      en: [
        {
          h: "1. The three credit-loss stages",
          list: [
            "Stage 1: no significant increase in credit risk — a 12-month expected loss is recognised.",
            "Stage 2: significant increase in credit risk but not credit-impaired — lifetime expected loss.",
            "Stage 3: credit-impaired — lifetime expected loss, and interest is computed on the net carrying amount.",
          ],
        },
        {
          h: "2. The simplified approach for trade receivables",
          p: [
            "For trade receivables and contract assets the standard permits the simplified approach: recognise lifetime expected losses directly, without tracking stages. Most commercial companies use it.",
            "The practical tool is a provision matrix: group balances by ageing band, then apply a historical loss rate adjusted for forward-looking information.",
          ],
        },
        {
          h: "3. Provision matrix example",
          table: {
            head: ["Ageing band", "Balance", "Loss rate", "Provision"],
            rows: [
              ["Not yet due", "500,000", "0.5%", "2,500"],
              ["1–30 days", "200,000", "2%", "4,000"],
              ["31–90 days", "120,000", "8%", "9,600"],
              ["Over 90 days", "80,000", "25%", "20,000"],
              ["Total", "900,000", "—", "36,100"],
            ],
          },
        },
        {
          h: "4. Journal entry",
          table: {
            head: ["Account", "Debit", "Credit"],
            rows: [
              ["Expected credit loss expense", "36,100", "—"],
              ["Loss allowance (contra receivables)", "—", "36,100"],
            ],
          },
        },
        {
          h: "5. Common mistakes",
          list: [
            "Reusing the same loss rate every year without reviewing actual collection behaviour.",
            "Failing to adjust historical rates for forward-looking sector or customer information.",
            "Writing a debt off receivables without first using the allowance already recognised.",
          ],
        },
      ],
    },
    faq: {
      ar: [
        { q: "هل النهج المبسّط اختياري؟", a: "هو إلزامي للذمم التجارية بدون مكوّن تمويلي جوهري، واختياري لبعض أصول العقود وذمم الإيجار." },
        { q: "هل يمكن عكس المخصص؟", a: "نعم، إذا تحسنت التوقعات يُعكس جزء من المخصص في قائمة الدخل." },
        { q: "أين يظهر المخصص في الميزانية؟", a: "مخصومًا من الذمم المدينة ليظهر صافي المبلغ القابل للتحصيل." },
      ],
      en: [
        { q: "Is the simplified approach optional?", a: "It is required for trade receivables without a significant financing component and optional for some contract and lease receivables." },
        { q: "Can the allowance be reversed?", a: "Yes. If expectations improve, part of the allowance is reversed through profit or loss." },
        { q: "Where does the allowance appear?", a: "As a deduction from receivables so the balance sheet shows the net recoverable amount." },
      ],
    },
    cta: { to: "/academies", ar: "ادخل أكاديمية IFRS", en: "Enter the IFRS academy" },
    related: ["ifrs-15-revenue-recognition-example", "ifrs-16-lease-accounting-example"],
  },
  {
    slug: "ias-2-inventory-valuation-lesson",
    kind: "course",
    updated: "2026-09-17",
    category: { ar: "معايير IFRS", en: "IFRS standards" },
    title: {
      ar: "درس IAS 2: تقييم المخزون وصافي القيمة القابلة للتحقق",
      en: "IAS 2 Lesson: Inventory Valuation and Net Realisable Value",
    },
    description: {
      ar: "شرح عملي لمعيار المخزون IAS 2: مكونات التكلفة، طرق التدفق، اختبار صافي القيمة القابلة للتحقق وقيود التخفيض.",
      en: "A practical IAS 2 walkthrough: cost components, cost formulas, the net realisable value test and the write-down entries.",
    },
    intro: {
      ar: "قاعدة IAS 2 بسيطة في جملة واحدة: يُقاس المخزون بالأقل من التكلفة وصافي القيمة القابلة للتحقق. التعقيد كله في تحديد ما الذي يدخل في التكلفة وما الذي يُستبعد.",
      en: "IAS 2 can be summarised in one sentence: inventory is measured at the lower of cost and net realisable value. The complexity lies in deciding what belongs in cost and what does not.",
    },
    blocks: {
      ar: [
        {
          h: "١. ما يدخل في التكلفة وما لا يدخل",
          table: {
            head: ["يُرسمل ضمن التكلفة", "يُحمّل على المصروفات"],
            rows: [
              ["سعر الشراء بعد خصم الخصومات التجارية", "الخصم النقدي المكتسب لاحقًا"],
              ["الرسوم الجمركية والضرائب غير المستردة", "ضريبة القيمة المضافة القابلة للاسترداد"],
              ["الشحن والمناولة حتى الموقع الحالي", "تكاليف التوزيع والبيع"],
              ["تكاليف التحويل والعمالة المباشرة والأعباء الصناعية", "الهدر غير الطبيعي والتخزين غير الضروري"],
            ],
          },
        },
        {
          h: "٢. طرق تحديد التكلفة",
          list: [
            "التمييز المحدد للبنود غير القابلة للاستبدال (مشروعات، أصول مخصصة).",
            "الوارد أولًا صادر أولًا FIFO.",
            "المتوسط المرجح — الأكثر استخدامًا في أنظمة ERP.",
            "طريقة LIFO غير مسموح بها في IFRS.",
          ],
        },
        {
          h: "٣. اختبار صافي القيمة القابلة للتحقق",
          p: [
            "صافي القيمة القابلة للتحقق = سعر البيع المقدر − تكاليف الإتمام − تكاليف البيع. يُجرى الاختبار بندًا بندًا وليس على المخزون ككل.",
            "مثال: صنف تكلفته 100,000، سعر بيعه المتوقع 95,000، وتكاليف بيعه 3,000 ⇒ صافي القيمة 92,000 ⇒ تخفيض بقيمة 8,000.",
          ],
        },
        {
          h: "٤. قيد التخفيض",
          table: {
            head: ["الحساب", "مدين", "دائن"],
            rows: [
              ["تكلفة المبيعات / خسارة تخفيض مخزون", "8,000", "—"],
              ["مخصص تخفيض المخزون", "—", "8,000"],
            ],
          },
        },
      ],
      en: [
        {
          h: "1. What goes into cost and what does not",
          table: {
            head: ["Capitalised in cost", "Expensed"],
            rows: [
              ["Purchase price net of trade discounts", "Settlement discounts earned later"],
              ["Customs duties and non-recoverable taxes", "Recoverable VAT"],
              ["Freight and handling to the present location", "Selling and distribution costs"],
              ["Conversion costs, direct labour and overheads", "Abnormal waste and unnecessary storage"],
            ],
          },
        },
        {
          h: "2. Cost formulas",
          list: [
            "Specific identification for items that are not ordinarily interchangeable.",
            "First-in, first-out (FIFO).",
            "Weighted average — the most common setting in ERP systems.",
            "LIFO is not permitted under IFRS.",
          ],
        },
        {
          h: "3. The net realisable value test",
          p: [
            "NRV = estimated selling price − costs to complete − costs to sell. The test is applied item by item, not to inventory as a whole.",
            "Example: an item costing 100,000 with an expected selling price of 95,000 and selling costs of 3,000 has an NRV of 92,000, so an 8,000 write-down is required.",
          ],
        },
        {
          h: "4. Write-down entry",
          table: {
            head: ["Account", "Debit", "Credit"],
            rows: [
              ["Cost of sales / inventory write-down", "8,000", "—"],
              ["Inventory write-down allowance", "—", "8,000"],
            ],
          },
        },
      ],
    },
    faq: {
      ar: [
        { q: "هل يمكن عكس التخفيض؟", a: "نعم، إذا زال سبب التخفيض يُعكس في حدود التخفيض السابق فقط." },
        { q: "هل تدخل الفوائد في تكلفة المخزون؟", a: "لا، إلا في حالات نادرة للمخزون المؤهل الذي يحتاج فترة طويلة للإعداد." },
        { q: "كيف يُطبّق ذلك في ERP؟", a: "تُضبط طريقة التقييم على مستوى المادة، ويُسجّل التخفيض كقيد تسوية مخزون." },
      ],
      en: [
        { q: "Can a write-down be reversed?", a: "Yes, when the cause no longer exists, limited to the amount of the original write-down." },
        { q: "Is interest part of inventory cost?", a: "No, except in rare cases of qualifying inventory that takes a substantial period to get ready." },
        { q: "How is this applied in ERP?", a: "The valuation method is set on the material master and the write-down is posted as an inventory adjustment." },
      ],
    },
    cta: { to: "/simulation", ar: "طبّقها في محاكي المخزون", en: "Apply it in the inventory simulator" },
    related: ["sap-fico-for-accountants", "chart-of-accounts-template"],
  },
  {
    slug: "ias-16-property-plant-equipment-lesson",
    kind: "course",
    updated: "2026-09-17",
    category: { ar: "معايير IFRS", en: "IFRS standards" },
    title: {
      ar: "درس IAS 16: الأصول الثابتة والإهلاك بالتطبيق العملي",
      en: "IAS 16 Lesson: Property, Plant and Equipment in Practice",
    },
    description: {
      ar: "درس في IAS 16 يغطي التكلفة الأولية، مكونات الأصل، طرق الإهلاك، إعادة التقييم والاستبعاد مع القيود المحاسبية.",
      en: "An IAS 16 lesson covering initial cost, componentisation, depreciation methods, revaluation and disposal with full journal entries.",
    },
    intro: {
      ar: "الأصول الثابتة هي أكبر بند في ميزانية أغلب الشركات الصناعية والحكومية، وأكثر بند تتكرر فيه أخطاء الرسملة. هذا الدرس يرتّب دورة حياة الأصل من الشراء حتى الاستبعاد.",
      en: "Property, plant and equipment is the largest balance-sheet line in most industrial and public entities, and the one where capitalisation errors happen most. This lesson walks the full asset life cycle from purchase to disposal.",
    },
    blocks: {
      ar: [
        {
          h: "١. التكلفة الأولية",
          list: [
            "سعر الشراء بعد الخصومات والرسوم غير المستردة.",
            "التكاليف المباشرة لجعل الأصل جاهزًا للاستخدام: النقل، التركيب، الاختبار، أتعاب المهندسين.",
            "التقدير الأولي لتكاليف التفكيك وإعادة الموقع لحالته إذا كان هناك التزام.",
            "لا تُرسمل: تكاليف التدريب، الإعلان، خسائر التشغيل الأولي.",
          ],
        },
        {
          h: "٢. الإهلاك بالمكونات",
          p: [
            "إذا كان لجزء من الأصل تكلفة جوهرية وعمر إنتاجي مختلف، يُهلك بشكل منفصل. مثال: محرك الطائرة أو مصعد المبنى.",
            "يبدأ الإهلاك عندما يصبح الأصل جاهزًا للاستخدام، لا عند بدء التشغيل الفعلي، ولا يتوقف عند التعطل المؤقت.",
          ],
        },
        {
          h: "٣. مثال قسط ثابت",
          table: {
            head: ["البند", "القيمة"],
            rows: [
              ["تكلفة الآلة", "600,000"],
              ["القيمة المتبقية", "60,000"],
              ["العمر الإنتاجي", "6 سنوات"],
              ["الإهلاك السنوي", "90,000"],
            ],
          },
        },
        {
          h: "٤. قيود دورة الحياة",
          table: {
            head: ["الحدث", "مدين", "دائن"],
            rows: [
              ["الإهلاك السنوي", "مصروف إهلاك 90,000", "مجمع الإهلاك 90,000"],
              ["بيع الأصل بعد 4 سنوات بـ 300,000", "نقدية 300,000 + مجمع إهلاك 360,000", "الأصل 600,000 + أرباح استبعاد 60,000"],
            ],
          },
        },
      ],
      en: [
        {
          h: "1. Initial cost",
          list: [
            "Purchase price net of discounts, including non-recoverable duties.",
            "Directly attributable costs of bringing the asset to working condition: transport, installation, testing, engineering fees.",
            "The initial estimate of dismantling and site restoration costs where an obligation exists.",
            "Not capitalised: training, advertising and initial operating losses.",
          ],
        },
        {
          h: "2. Component depreciation",
          p: [
            "Where a part of an asset has a significant cost and a different useful life, it is depreciated separately — an aircraft engine or a building lift, for example.",
            "Depreciation starts when the asset is available for use, not when production begins, and does not stop during temporary idleness.",
          ],
        },
        {
          h: "3. Straight-line example",
          table: {
            head: ["Item", "Amount"],
            rows: [
              ["Machine cost", "600,000"],
              ["Residual value", "60,000"],
              ["Useful life", "6 years"],
              ["Annual depreciation", "90,000"],
            ],
          },
        },
        {
          h: "4. Life-cycle entries",
          table: {
            head: ["Event", "Debit", "Credit"],
            rows: [
              ["Annual depreciation", "Depreciation expense 90,000", "Accumulated depreciation 90,000"],
              ["Sale after 4 years for 300,000", "Cash 300,000 + Accumulated depreciation 360,000", "Asset 600,000 + Gain on disposal 60,000"],
            ],
          },
        },
      ],
    },
    faq: {
      ar: [
        { q: "متى تُراجع الأعمار الإنتاجية؟", a: "في نهاية كل سنة مالية على الأقل، وأي تغيير يُعامل كتغير في تقدير محاسبي مستقبلًا." },
        { q: "هل يجوز إعادة تقييم الأصول؟", a: "نعم، بنموذج إعادة التقييم لكل فئة كاملة، مع إثبات الفائض في الدخل الشامل الآخر." },
        { q: "ما الفرق بين الصيانة والتحسين؟", a: "الصيانة الدورية مصروف، والإنفاق الذي يزيد المنافع أو العمر يُرسمل." },
      ],
      en: [
        { q: "When are useful lives reviewed?", a: "At least at each financial year end; any change is treated prospectively as a change in estimate." },
        { q: "Is revaluation allowed?", a: "Yes, under the revaluation model applied to an entire class, with the surplus recognised in other comprehensive income." },
        { q: "Repair versus improvement?", a: "Routine maintenance is an expense; spending that increases benefits or extends life is capitalised." },
      ],
    },
    cta: { to: "/simulation", ar: "طبّق دورة الأصول الثابتة", en: "Run the fixed-asset cycle" },
    related: ["ifrs-16-lease-accounting-example", "chart-of-accounts-template"],
  },
  {
    slug: "ipsas-17-public-sector-assets-lesson",
    kind: "course",
    updated: "2026-09-17",
    category: { ar: "معايير IPSAS", en: "IPSAS standards" },
    title: {
      ar: "درس IPSAS 17: أصول القطاع الحكومي والبنية التحتية",
      en: "IPSAS 17 Lesson: Public Sector Assets and Infrastructure",
    },
    description: {
      ar: "كيف تُعالج الجهات الحكومية أصول البنية التحتية والأصول التراثية وفق IPSAS 17 مع أمثلة قيود وإهلاك.",
      en: "How public entities account for infrastructure and heritage assets under IPSAS 17, with worked entries and depreciation examples.",
    },
    intro: {
      ar: "الجهات الحكومية تملك أصولًا لا يملكها القطاع الخاص: طرق، جسور، شبكات صرف، مبانٍ تراثية. IPSAS 17 يضع قواعد الاعتراف والقياس لهذه الأصول ضمن أساس الاستحقاق.",
      en: "Public entities hold assets the private sector rarely does: roads, bridges, drainage networks and heritage buildings. IPSAS 17 sets the recognition and measurement rules for them under accrual accounting.",
    },
    blocks: {
      ar: [
        {
          h: "١. أصول البنية التحتية",
          list: [
            "تتميز بأنها جزء من منظومة، طويلة العمر، وغير قابلة للبيع عادةً.",
            "تُعترف كأصول ثابتة وتُهلك على عمرها الإنتاجي مثل باقي الأصول.",
            "تُقسم إلى مكونات عند اختلاف الأعمار (الطبقة السطحية للطريق مقابل القاعدة).",
          ],
        },
        {
          h: "٢. القياس عند الاقتناء بدون مقابل",
          p: [
            "كثير من أصول الحكومة تُنقل بين الجهات بدون مقابل نقدي. في هذه الحالة يُقاس الأصل بالقيمة العادلة في تاريخ الاقتناء.",
            "القيد: مدين الأصل الثابت / دائن إيراد من معاملات غير تبادلية.",
          ],
        },
        {
          h: "٣. الأصول التراثية",
          p: [
            "لا يُلزم المعيار بالاعتراف بالأصول التراثية، لكنه يشجّع عليه. إذا اعتُرف بها تُطبق عليها متطلبات الإفصاح نفسها.",
          ],
        },
        {
          h: "٤. مثال إهلاك طريق بالمكونات",
          table: {
            head: ["المكوّن", "التكلفة", "العمر", "الإهلاك السنوي"],
            rows: [
              ["الطبقة الأساسية", "8,000,000", "40 سنة", "200,000"],
              ["الطبقة السطحية", "2,000,000", "10 سنوات", "200,000"],
              ["الإشارات والإنارة", "1,000,000", "8 سنوات", "125,000"],
            ],
          },
        },
      ],
      en: [
        {
          h: "1. Infrastructure assets",
          list: [
            "They are part of a system, long-lived, and usually not disposable in an open market.",
            "They are recognised as property, plant and equipment and depreciated over their useful lives.",
            "They are split into components when lives differ — a road surface versus its base layer.",
          ],
        },
        {
          h: "2. Measuring assets acquired without consideration",
          p: [
            "Many public assets transfer between entities with no cash consideration. In that case the asset is measured at fair value at the acquisition date.",
            "Entry: debit property, plant and equipment / credit non-exchange revenue.",
          ],
        },
        {
          h: "3. Heritage assets",
          p: [
            "The standard does not require recognition of heritage assets but encourages it. Where they are recognised, the same disclosure requirements apply.",
          ],
        },
        {
          h: "4. Road component depreciation example",
          table: {
            head: ["Component", "Cost", "Life", "Annual depreciation"],
            rows: [
              ["Base layer", "8,000,000", "40 years", "200,000"],
              ["Surface layer", "2,000,000", "10 years", "200,000"],
              ["Signage and lighting", "1,000,000", "8 years", "125,000"],
            ],
          },
        },
      ],
    },
    faq: {
      ar: [
        { q: "هل الأراضي الحكومية تُهلك؟", a: "لا، الأرض عمرها غير محدد ولا تُهلك ما لم تكن محاجر أو مواقع ردم." },
        { q: "ما مصدر القيمة العادلة؟", a: "تقييم فني معتمد أو تكلفة الاستبدال المستهلكة عند غياب سوق نشط." },
        { q: "هل يختلف IPSAS 17 عن IAS 16؟", a: "الإطار متقارب جدًا، والاختلاف في المعاملات غير التبادلية والأصول التراثية." },
      ],
      en: [
        { q: "Is government land depreciated?", a: "No. Land has an indefinite life and is not depreciated unless it is a quarry or landfill site." },
        { q: "Where does fair value come from?", a: "A professional valuation, or depreciated replacement cost when no active market exists." },
        { q: "How does IPSAS 17 differ from IAS 16?", a: "The frameworks are closely aligned; the differences concern non-exchange transactions and heritage assets." },
      ],
    },
    cta: { to: "/academies", ar: "ادخل أكاديمية IPSAS", en: "Enter the IPSAS academy" },
    related: ["ipsas-government-accounting-guide", "ias-16-property-plant-equipment-lesson"],
  },
  {
    slug: "ipsas-23-non-exchange-revenue-lesson",
    kind: "course",
    updated: "2026-09-17",
    category: { ar: "معايير IPSAS", en: "IPSAS standards" },
    title: {
      ar: "درس IPSAS 23: الإيرادات من المعاملات غير التبادلية",
      en: "IPSAS 23 Lesson: Revenue from Non-Exchange Transactions",
    },
    description: {
      ar: "شرح IPSAS 23: الضرائب والمنح والتحويلات، متى تُعترف كإيراد ومتى تُعترف كالتزام، مع قيود عملية.",
      en: "IPSAS 23 explained: taxes, grants and transfers, when they are revenue and when they are a liability, with practical entries.",
    },
    intro: {
      ar: "الجهة الحكومية تحصل على معظم مواردها بلا مقابل مباشر: ضرائب، رسوم، منح، تحويلات. IPSAS 23 يجيب عن سؤالين: متى يوجد أصل؟ ومتى يتحول إلى إيراد؟",
      en: "Public entities obtain most of their resources without giving equal value in return: taxes, fees, grants and transfers. IPSAS 23 answers two questions: when does an asset exist, and when does it become revenue?",
    },
    blocks: {
      ar: [
        {
          h: "١. التسلسل المنطقي للاعتراف",
          list: [
            "هل يوجد تدفق موارد مستقبلي محتمل ويمكن قياسه؟ إذًا اعترف بالأصل.",
            "هل هناك شرط يلزم إعادة المورد إذا لم يُستخدم في غرضه؟ إذًا اعترف بالتزام بقيمة الشرط.",
            "الفرق بين الأصل والالتزام يُعترف به إيرادًا.",
          ],
        },
        {
          h: "٢. القيد المزدوج للمنحة المشروطة",
          table: {
            head: ["الحدث", "مدين", "دائن"],
            rows: [
              ["استلام منحة 1,000,000 مشروطة ببناء مدرسة", "النقدية 1,000,000", "التزام منح مشروطة 1,000,000"],
              ["إنفاق 400,000 على البناء", "التزام منح مشروطة 400,000", "إيراد منح 400,000"],
            ],
          },
        },
        {
          h: "٣. الضرائب",
          p: [
            "يُعترف بإيراد الضريبة عند وقوع الحدث الخاضع للضريبة وتوافر القياس الموثوق: تحقق الدخل، إتمام البيع، امتلاك العقار في تاريخ التقييم.",
            "المبالغ المحصلة مقدمًا عن سنوات لاحقة تُعرض التزامًا وليست إيرادًا.",
          ],
        },
        {
          h: "٤. الفرق بين الشرط والقيد",
          table: {
            head: ["النوع", "الأثر المحاسبي"],
            rows: [
              ["شرط (Condition) مع التزام إعادة", "التزام ثم إيراد تدريجي"],
              ["قيد استخدام (Restriction) بدون إعادة", "إيراد فوري مع إفصاح"],
            ],
          },
        },
      ],
      en: [
        {
          h: "1. The recognition sequence",
          list: [
            "Is a future inflow of resources probable and measurable? Then recognise an asset.",
            "Is there a condition requiring return of the resource if it is not used as specified? Then recognise a liability for that amount.",
            "The difference between the asset and the liability is recognised as revenue.",
          ],
        },
        {
          h: "2. Double entry for a conditional grant",
          table: {
            head: ["Event", "Debit", "Credit"],
            rows: [
              ["Receive a 1,000,000 grant conditional on building a school", "Cash 1,000,000", "Conditional grant liability 1,000,000"],
              ["Spend 400,000 on construction", "Conditional grant liability 400,000", "Grant revenue 400,000"],
            ],
          },
        },
        {
          h: "3. Taxes",
          p: [
            "Tax revenue is recognised when the taxable event occurs and the amount can be measured reliably: income earned, a sale completed, property owned at the valuation date.",
            "Amounts collected in advance for later periods are presented as a liability, not revenue.",
          ],
        },
        {
          h: "4. Condition versus restriction",
          table: {
            head: ["Type", "Accounting effect"],
            rows: [
              ["Condition with a return obligation", "Liability first, then revenue as it is satisfied"],
              ["Restriction on use without return", "Revenue immediately, with disclosure"],
            ],
          },
        },
      ],
    },
    faq: {
      ar: [
        { q: "هل المنح العينية تُعترف؟", a: "نعم، تُقاس بالقيمة العادلة عند إمكان القياس الموثوق." },
        { q: "كيف تُعالج الغرامات؟", a: "تُعترف إيرادًا عند نشوء حق قابل للتحصيل، مع مراعاة احتمالية التحصيل." },
        { q: "هل يُطبق IPSAS 23 على الرسوم مقابل خدمة؟", a: "لا، الرسوم مقابل خدمة معاملة تبادلية تخضع لمعيار الإيراد التبادلي." },
      ],
      en: [
        { q: "Are in-kind grants recognised?", a: "Yes, measured at fair value when it can be determined reliably." },
        { q: "How are fines treated?", a: "Recognised as revenue when an enforceable right arises, considering collectability." },
        { q: "Does IPSAS 23 cover service fees?", a: "No. Fees charged for a service are exchange transactions covered by the exchange revenue standard." },
      ],
    },
    cta: { to: "/academies", ar: "ادخل أكاديمية IPSAS", en: "Enter the IPSAS academy" },
    related: ["ipsas-government-accounting-guide", "ipsas-17-public-sector-assets-lesson"],
  },
];
