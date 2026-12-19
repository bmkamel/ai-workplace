/**
 * Client-safe country-pack metadata ONLY: code, names, currency, review date
 * and simulation rates. The full gated pack content (sections, filing
 * calendar, COA notes, sources) lives in country-packs.ts and is served only
 * to signed-in learners via src/lib/country-packs.functions.ts — it must
 * never ship in the client bundle (security finding 2026-12-19).
 * Regenerate from COUNTRY_PACKS when packs change; guard test asserts parity
 * of codes/rates against the full packs.
 */
export type Bilingual = { ar: string; en: string };
export type CountrySimulationProfile = {
  vatRatePercent: number;
  vatInForce: boolean;
  inputVatAccount: string | null;
  outputVatAccount: string | null;
  corporateTaxRatePercent: number;
  corporateTaxNote: Bilingual;
  currencyDecimals: number;
};
export type CountryPackMeta = {
  code: string;
  aliases: string[];
  name: Bilingual;
  currency: { code: string; symbol: string };
  reviewedAt: string;
  simulation: CountrySimulationProfile | null;
};

export const COUNTRY_PACK_META: CountryPackMeta[] = [
 {
  "code": "EG",
  "aliases": [
   "EG",
   "EGY",
   "Egypt",
   "مصر",
   "جمهورية مصر العربية"
  ],
  "name": {
   "ar": "جمهورية مصر العربية",
   "en": "Arab Republic of Egypt"
  },
  "currency": {
   "code": "EGP",
   "symbol": "ج.م"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 14,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 22.5,
   "corporateTaxNote": {
    "ar": "22.5% سعر عام لضريبة الشركات",
    "en": "22.5% general corporate tax rate"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "SA",
  "aliases": [
   "SA",
   "SAU",
   "KSA",
   "Saudi",
   "السعودية",
   "المملكة العربية السعودية"
  ],
  "name": {
   "ar": "المملكة العربية السعودية",
   "en": "Kingdom of Saudi Arabia"
  },
  "currency": {
   "code": "SAR",
   "symbol": "ر.س"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 15,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 20,
   "corporateTaxNote": {
    "ar": "ضريبة دخل 20% على حصة الأجنبي؛ زكاة 2.5% للسعودي/الخليجي",
    "en": "20% income tax on foreign share; 2.5% zakat for Saudi/GCC"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "AE",
  "aliases": [
   "AE",
   "UAE",
   "ARE",
   "الإمارات",
   "الامارات"
  ],
  "name": {
   "ar": "الإمارات العربية المتحدة",
   "en": "United Arab Emirates"
  },
  "currency": {
   "code": "AED",
   "symbol": "د.إ"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 5,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 9,
   "corporateTaxNote": {
    "ar": "9% فوق 375,000 درهم أرباح خاضعة",
    "en": "9% above AED 375,000 taxable profit"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "KW",
  "aliases": [
   "KW",
   "KWT",
   "Kuwait",
   "الكويت",
   "دولة الكويت"
  ],
  "name": {
   "ar": "دولة الكويت",
   "en": "State of Kuwait"
  },
  "currency": {
   "code": "KWD",
   "symbol": "د.ك"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 0,
   "vatInForce": false,
   "inputVatAccount": null,
   "outputVatAccount": null,
   "corporateTaxRatePercent": 15,
   "corporateTaxNote": {
    "ar": "15% على الكيانات الأجنبية فقط؛ الشركات الكويتية/الخليجية خارج ضريبة الدخل مع زكاة/NLST لشركات المساهمة",
    "en": "15% on foreign entities only; Kuwaiti/GCC-owned companies are outside income tax, with zakat/NLST for shareholding companies"
   },
   "currencyDecimals": 3
  }
 },
 {
  "code": "QA",
  "aliases": [
   "QA",
   "QAT",
   "Qatar",
   "قطر",
   "دولة قطر"
  ],
  "name": {
   "ar": "دولة قطر",
   "en": "State of Qatar"
  },
  "currency": {
   "code": "QAR",
   "symbol": "ر.ق"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 0,
   "vatInForce": false,
   "inputVatAccount": null,
   "outputVatAccount": null,
   "corporateTaxRatePercent": 10,
   "corporateTaxNote": {
    "ar": "10% على حصة الملكية الأجنبية من الأرباح الخاضعة؛ الشركات المملوكة قطرياً/خليجياً معفاة",
    "en": "10% on the foreign-ownership share of taxable profit; Qatari/GCC-owned companies are exempt"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "OM",
  "aliases": [
   "OM",
   "OMN",
   "Oman",
   "عمان",
   "عُمان",
   "سلطنة عمان",
   "سلطنة عُمان"
  ],
  "name": {
   "ar": "سلطنة عُمان",
   "en": "Sultanate of Oman"
  },
  "currency": {
   "code": "OMR",
   "symbol": "ر.ع"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 5,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 15,
   "corporateTaxNote": {
    "ar": "15% قياسية، و3% للمنشآت الصغيرة المؤهلة بشروط رأس المال والدخل وعدد العمال",
    "en": "15% standard; 3% for qualifying small establishments under capital, income and headcount conditions"
   },
   "currencyDecimals": 3
  }
 },
 {
  "code": "BH",
  "aliases": [
   "BH",
   "BHR",
   "Bahrain",
   "البحرين",
   "مملكة البحرين"
  ],
  "name": {
   "ar": "مملكة البحرين",
   "en": "Kingdom of Bahrain"
  },
  "currency": {
   "code": "BHD",
   "symbol": "د.ب"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 10,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 0,
   "corporateTaxNote": {
    "ar": "لا ضريبة شركات عامة؛ 46% على شركات النفط والغاز وDMTT بنسبة 15% على المجموعات الكبيرة من 2025",
    "en": "No general corporate tax; 46% for oil and gas companies and a 15% DMTT for large groups from 2025"
   },
   "currencyDecimals": 3
  }
 },
 {
  "code": "JO",
  "aliases": [
   "JO",
   "JOR",
   "Jordan",
   "الأردن",
   "المملكة الأردنية الهاشمية"
  ],
  "name": {
   "ar": "المملكة الأردنية الهاشمية",
   "en": "Hashemite Kingdom of Jordan"
  },
  "currency": {
   "code": "JOD",
   "symbol": "د.أ"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 16,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 20,
   "corporateTaxNote": {
    "ar": "20% عامة + مساهمة وطنية 1% غالباً؛ قطاعات 24% وبنوك 35%",
    "en": "20% general plus usually 1% national contribution; 24% some sectors, banks 35%"
   },
   "currencyDecimals": 3
  }
 },
 {
  "code": "LB",
  "aliases": [
   "LB",
   "LBN",
   "Lebanon",
   "لبنان",
   "الجمهورية اللبنانية"
  ],
  "name": {
   "ar": "الجمهورية اللبنانية",
   "en": "Lebanese Republic"
  },
  "currency": {
   "code": "LBP",
   "symbol": "ل.ل"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 11,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 17,
   "corporateTaxNote": {
    "ar": "17% على أرباح شركات الأموال؛ أنظمة خاصة للهولدنغ والأوفشور",
    "en": "17% on capital-company profits; special holding/offshore regimes"
   },
   "currencyDecimals": 0
  }
 },
 {
  "code": "SY",
  "aliases": [
   "SY",
   "SYR",
   "Syria",
   "سوريا",
   "الجمهورية العربية السورية"
  ],
  "name": {
   "ar": "الجمهورية العربية السورية",
   "en": "Syrian Arab Republic"
  },
  "currency": {
   "code": "SYP",
   "symbol": "ل.س"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 0,
   "vatInForce": false,
   "inputVatAccount": null,
   "outputVatAccount": null,
   "corporateTaxRatePercent": 20,
   "corporateTaxNote": {
    "ar": "20% لمعظم الشركات المحدودة/المساهمة في مصادر 2026؛ مصارف 25% ونفط/غاز 35% وإصلاح ضريبي قيد التطبيق — تحقق رسمياً",
    "en": "20% for most LLCs/joint-stock in 2026 sources; banks 25%, oil/gas 35%, tax reform in transition — verify officially"
   },
   "currencyDecimals": 0
  }
 },
 {
  "code": "IQ",
  "aliases": [
   "IQ",
   "IRQ",
   "Iraq",
   "العراق",
   "جمهورية العراق"
  ],
  "name": {
   "ar": "جمهورية العراق",
   "en": "Republic of Iraq"
  },
  "currency": {
   "code": "IQD",
   "symbol": "د.ع"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 0,
   "vatInForce": false,
   "inputVatAccount": null,
   "outputVatAccount": null,
   "corporateTaxRatePercent": 15,
   "corporateTaxNote": {
    "ar": "15% عامة؛ 35% لشركات نفط/غاز أجنبية في عقود محددة",
    "en": "15% general; 35% for foreign oil/gas companies under specified contracts"
   },
   "currencyDecimals": 0
  }
 },
 {
  "code": "YE",
  "aliases": [
   "YE",
   "YEM",
   "Yemen",
   "اليمن",
   "الجمهورية اليمنية"
  ],
  "name": {
   "ar": "الجمهورية اليمنية",
   "en": "Republic of Yemen"
  },
  "currency": {
   "code": "YER",
   "symbol": "ر.ي"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 5,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 20,
   "corporateTaxNote": {
    "ar": "20% عامة؛ 35% اتصالات دولية/سجائر و50% هاتف محمول في مصادر ضريبية",
    "en": "20% general; 35% international telecom/cigarettes and 50% mobile in tax sources"
   },
   "currencyDecimals": 0
  }
 },
 {
  "code": "PS",
  "aliases": [
   "PS",
   "PSE",
   "Palestine",
   "فلسطين",
   "دولة فلسطين"
  ],
  "name": {
   "ar": "دولة فلسطين",
   "en": "State of Palestine"
  },
  "currency": {
   "code": "ILS",
   "symbol": "₪"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 16,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 15,
   "corporateTaxNote": {
    "ar": "15% عامة؛ بنوك/احتكارات واتصالات بنسب أعلى",
    "en": "15% general; banks/monopolies/telecom higher"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "LY",
  "aliases": [
   "LY",
   "LBY",
   "Libya",
   "ليبيا",
   "دولة ليبيا"
  ],
  "name": {
   "ar": "دولة ليبيا",
   "en": "State of Libya"
  },
  "currency": {
   "code": "LYD",
   "symbol": "د.ل"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 0,
   "vatInForce": false,
   "inputVatAccount": null,
   "outputVatAccount": null,
   "corporateTaxRatePercent": 20,
   "corporateTaxNote": {
    "ar": "20% ثابتة على أرباح الشركات (قانون 7/2010 مادة 70)",
    "en": "Flat 20% on company profits (Law 7/2010 Art. 70)"
   },
   "currencyDecimals": 3
  }
 },
 {
  "code": "TN",
  "aliases": [
   "TN",
   "TUN",
   "Tunisia",
   "تونس",
   "الجمهورية التونسية"
  ],
  "name": {
   "ar": "الجمهورية التونسية",
   "en": "Republic of Tunisia"
  },
  "currency": {
   "code": "TND",
   "symbol": "د.ت"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 19,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 20,
   "corporateTaxNote": {
    "ar": "20% عامة من 2025؛ 10% أنشطة مخفضة ونسب أعلى بنوك/طاقة/اتصالات",
    "en": "20% general from 2025; 10% reduced activities, higher banks/energy/telecom"
   },
   "currencyDecimals": 3
  }
 },
 {
  "code": "DZ",
  "aliases": [
   "DZ",
   "DZA",
   "Algeria",
   "الجزائر",
   "الجمهورية الجزائرية"
  ],
  "name": {
   "ar": "الجمهورية الجزائرية الديمقراطية الشعبية",
   "en": "People's Democratic Republic of Algeria"
  },
  "currency": {
   "code": "DZD",
   "symbol": "د.ج"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 19,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 26,
   "corporateTaxNote": {
    "ar": "IBS: 19% إنتاج، 23% بناء/أشغال وسياحة، 26% أنشطة أخرى — المحاكاة 26% عامة",
    "en": "IBS: 19% production, 23% construction/public works & tourism, 26% other — simulation uses 26% general"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "MA",
  "aliases": [
   "MA",
   "MAR",
   "Morocco",
   "المغرب",
   "المملكة المغربية"
  ],
  "name": {
   "ar": "المملكة المغربية",
   "en": "Kingdom of Morocco"
  },
  "currency": {
   "code": "MAD",
   "symbol": "د.م."
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 20,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 20,
   "corporateTaxNote": {
    "ar": "20% لربح صافٍ دون 100 مليون درهم؛ 35% فوقها و40% بنوك/تأمين",
    "en": "20% below MAD 100m net profit; 35% above, 40% banks/insurance"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "SD",
  "aliases": [
   "SD",
   "SDN",
   "Sudan",
   "السودان",
   "جمهورية السودان"
  ],
  "name": {
   "ar": "جمهورية السودان",
   "en": "Republic of Sudan"
  },
  "currency": {
   "code": "SDG",
   "symbol": "ج.س"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 17,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 35,
   "corporateTaxNote": {
    "ar": "أرباح أعمال بحسب القطاع حتى 35% في المصادر؛ المحاكاة تستخدم 35% كحد عام — تحقق من سعر قطاعك",
    "en": "Business profits by sector up to 35% in sources; simulation uses 35% headline — verify your sector rate"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "DE",
  "aliases": [
   "DE",
   "DEU",
   "Germany",
   "Deutschland",
   "ألمانيا",
   "جمهورية ألمانيا الاتحادية"
  ],
  "name": {
   "ar": "جمهورية ألمانيا الاتحادية",
   "en": "Federal Republic of Germany"
  },
  "currency": {
   "code": "EUR",
   "symbol": "€"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 19,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 15.825,
   "corporateTaxNote": {
    "ar": "ضريبة شركات 15% + علاوة تضامن 5.5% منها = 15.825% اتحادياً، تضاف إليها ضريبة تجارة بلدية Gewerbesteuer (العبء المدمج النموذجي نحو 30% بحسب البلدية)",
    "en": "Corporate tax 15% + 5.5% solidarity surcharge on it = 15.825% federal, plus municipal trade tax (Gewerbesteuer); typical combined burden about 30% depending on municipality"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "GB",
  "aliases": [
   "GB",
   "GBR",
   "UK",
   "United Kingdom",
   "Britain",
   "بريطانيا",
   "المملكة المتحدة",
   "المملكة المتحدة لبريطانيا العظمى وأيرلندا الشمالية"
  ],
  "name": {
   "ar": "المملكة المتحدة",
   "en": "United Kingdom"
  },
  "currency": {
   "code": "GBP",
   "symbol": "£"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 20,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 25,
   "corporateTaxNote": {
    "ar": "نسبة رئيسة 25% على الأرباح فوق 250,000 جنيه، ونسبة أرباح صغيرة 19% حتى 50,000 جنيه، وإعفاء حدّي marginal relief بينهما",
    "en": "Main rate 25% on profits above GBP 250,000, small profits rate 19% up to GBP 50,000, with marginal relief between the two"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "FR",
  "aliases": [
   "FR",
   "FRA",
   "France",
   "فرنسا",
   "الجمهورية الفرنسية"
  ],
  "name": {
   "ar": "فرنسا",
   "en": "France"
  },
  "currency": {
   "code": "EUR",
   "symbol": "€"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 20,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 25,
   "corporateTaxNote": {
    "ar": "نسبة عامة 25%، ونسبة مخفضة 15% للمنشآت الصغيرة والمتوسطة المؤهلة على أول 42,500 يورو من الربح",
    "en": "Standard rate 25%, with a reduced 15% rate for qualifying SMEs on the first EUR 42,500 of profit"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "NL",
  "aliases": [
   "NL",
   "NLD",
   "Netherlands",
   "Holland",
   "هولندا",
   "مملكة هولندا",
   "الأراضي المنخفضة"
  ],
  "name": {
   "ar": "هولندا",
   "en": "Netherlands"
  },
  "currency": {
   "code": "EUR",
   "symbol": "€"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 21,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 25.8,
   "corporateTaxNote": {
    "ar": "نسبة 19% على أول 200,000 يورو من الربح الخاضع، و25.8% على ما زاد عليها",
    "en": "19% on the first EUR 200,000 of taxable profit and 25.8% on the excess"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "ES",
  "aliases": [
   "ES",
   "ESP",
   "Spain",
   "España",
   "إسبانيا",
   "مملكة إسبانيا"
  ],
  "name": {
   "ar": "إسبانيا",
   "en": "Spain"
  },
  "currency": {
   "code": "EUR",
   "symbol": "€"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 21,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 25,
   "corporateTaxNote": {
    "ar": "النسبة العامة 25%؛ والمنشآت الصغيرة دون 10 ملايين يورو رقم أعمال 23% في 2026، والمتناهية الصغر دون مليون يورو 19% على أول 50,000 يورو و21% على ما زاد",
    "en": "General rate 25%; small entities under EUR 10 million turnover pay 23% in 2026, and micro-entities under EUR 1 million pay 19% on the first EUR 50,000 and 21% on the excess"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "IT",
  "aliases": [
   "IT",
   "ITA",
   "Italy",
   "Italia",
   "إيطاليا",
   "الجمهورية الإيطالية"
  ],
  "name": {
   "ar": "إيطاليا",
   "en": "Italy"
  },
  "currency": {
   "code": "EUR",
   "symbol": "€"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 22,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 24,
   "corporateTaxNote": {
    "ar": "ضريبة شركات IRES ‏24%، تضاف إليها ضريبة إقليمية IRAP ‏3.9% عادة على صافي قيمة الإنتاج لا على الربح",
    "en": "IRES corporation tax 24%, plus the regional IRAP usually at 3.9% on net value of production, not on profit"
   },
   "currencyDecimals": 2
  }
 },
 {
  "code": "IE",
  "aliases": [
   "IE",
   "IRL",
   "Ireland",
   "Éire",
   "Eire",
   "أيرلندا",
   "جمهورية أيرلندا"
  ],
  "name": {
   "ar": "أيرلندا",
   "en": "Ireland"
  },
  "currency": {
   "code": "EUR",
   "symbol": "€"
  },
  "reviewedAt": "2026-12-17",
  "simulation": {
   "vatRatePercent": 23,
   "vatInForce": true,
   "inputVatAccount": "1150",
   "outputVatAccount": "2050",
   "corporateTaxRatePercent": 12.5,
   "corporateTaxNote": {
    "ar": "ضريبة شركات 12.5% على دخل التجارة، و25% على الدخل غير التجاري كالإيجارات والاستثمار، وحد أدنى 15% للمجموعات الكبيرة الخاضعة للركيزة الثانية",
    "en": "Corporation tax 12.5% on trading income and 25% on non-trading income such as rents and investment, with a 15% minimum for large groups under Pillar Two"
   },
   "currencyDecimals": 2
  }
 }
];

export const COUNTRY_PACK_ORDER: string[] = ["EG", "SA", "AE", "KW", "QA", "OM", "BH", "JO", "LB", "SY", "IQ", "YE", "PS", "LY", "TN", "DZ", "MA", "SD", "DE", "GB", "FR", "NL", "ES", "IT", "IE"];

export const COUNTRY_PACK_DISCLAIMER: Bilingual = {"ar": "محتوى تعليمي ملخص بمصادر رسمية وتاريخ مراجعة، وليس استشارة ضريبية أو قانونية. تحقق من المصدر الرسمي قبل التطبيق العملي.", "en": "Educational summary with official sources and a review date — not tax or legal advice. Verify with the official source before applying in practice."};

export function getCountryPackMeta(codeOrName: string | null | undefined): CountryPackMeta | null {
  if (!codeOrName) return null;
  const needle = codeOrName.trim().toLowerCase();
  return (
    COUNTRY_PACK_META.find(
      (p) => p.code.toLowerCase() === needle || p.aliases.some((a) => a.toLowerCase() === needle),
    ) ?? null
  );
}

export function sortByCountryPackOrder<T extends { code: string; name_en?: string }>(rows: T[]): T[] {
  const rank = (code: string) => {
    const i = COUNTRY_PACK_ORDER.indexOf(code.toUpperCase());
    return i === -1 ? COUNTRY_PACK_ORDER.length : i;
  };
  return [...rows].sort((a, b) => rank(a.code) - rank(b.code) || (a.name_en ?? a.code).localeCompare(b.name_en ?? b.code));
}

export function getCountrySimulationProfile(
  codeOrName: string | null | undefined,
): CountrySimulationProfile | null {
  return getCountryPackMeta(codeOrName)?.simulation ?? null;
}

export function simulationTaxForInvoice(
  codeOrName: string | null | undefined,
  net: number,
): { ratePercent: number; tax: number; gross: number; inputVatAccount: string | null; outputVatAccount: string | null } | null {
  const profile = getCountrySimulationProfile(codeOrName);
  if (!profile) return null;
  const factor = 10 ** profile.currencyDecimals;
  const tax = Math.round(net * (profile.vatRatePercent / 100) * factor) / factor;
  return {
    ratePercent: profile.vatRatePercent,
    tax,
    gross: Math.round((net + tax) * factor) / factor,
    inputVatAccount: profile.inputVatAccount,
    outputVatAccount: profile.outputVatAccount,
  };
}
