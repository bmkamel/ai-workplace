/** BMK Excel + Google Sheets complete course: beginner tables -> professional dashboard/Pivot/Power Query/financial modelling.
 * Practical tasks are auto-checked by expected values + formula patterns (see excel-tasks checker);
 * completion feeds experience-certificate evidence. Videos: per module, AR/EN, dialect by country,
 * medium pace, watermark "BMK Business and Management Knowledge" (plan in docs/excel-sheets-curriculum.md). */
export type ExcelLevel = "beginner" | "intermediate" | "advanced" | "professional";
export type ExcelModule = {
  id: string; level: ExcelLevel; title: { ar: string; en: string };
  skills: string[]; sheetsEquivalent: string;
  task: { brief: { ar: string; en: string }; expected: { key: string; value: number }[]; formulaPatterns: string[] };
  video: { minutes: number; screens: string };
  certificateEvidence: string;
};
export const EXCEL_CURRICULUM: ExcelModule[] = [
  { id:"tables-basics", level:"beginner", title:{ar:"الجداول والتنسيق من الصفر",en:"Tables & formatting from zero"},
    skills:["create table","sort/filter","number formats","print setup"], sheetsEquivalent:"Sheets table + filter views",
    task:{brief:{ar:"جدول مبيعات 4 فواتير: الإجمالي والمتوسط والأعلى",en:"Sales table: total, average, max"},expected:[{key:"total",value:60000},{key:"average",value:15000},{key:"max",value:25000}],formulaPatterns:["SUM","AVERAGE","MAX"]},
    video:{minutes:6,screens:"Excel ribbon Home/Insert Table + Sheets equivalent"}, certificateEvidence:"Excel beginner: structured tables" },
  { id:"formulas-core", level:"beginner", title:{ar:"الصيغ الأساسية والمراجع",en:"Core formulas & references"},
    skills:["SUM/AVERAGE/COUNT","relative/absolute refs","IF","percentages"], sheetsEquivalent:"same functions in Sheets",
    task:{brief:{ar:"ضريبة 5% على 60000 والإجمالي الشامل",en:"5% VAT on 60000 and gross"},expected:[{key:"vat",value:3000},{key:"gross",value:63000}],formulaPatterns:["IF","*5%"]},
    video:{minutes:7,screens:"formula bar, fill handle"}, certificateEvidence:"Excel beginner: core formulas" },
  { id:"lookup-clean", level:"intermediate", title:{ar:"البحث وتنظيف البيانات",en:"Lookup & data cleaning"},
    skills:["XLOOKUP/VLOOKUP","INDEX/MATCH","TEXT/LEFT/TRIM","remove duplicates","data validation"], sheetsEquivalent:"XLOOKUP in Sheets, IMPORTRANGE",
    task:{brief:{ar:"سعر منتج بالبحث × الكمية",en:"Lookup price x quantity"},expected:[{key:"amount",value:4500}],formulaPatterns:["XLOOKUP","VLOOKUP","INDEX"]},
    video:{minutes:8,screens:"Data tools, validation dialog"}, certificateEvidence:"Excel intermediate: lookup & cleaning" },
  { id:"conditional-agg", level:"intermediate", title:{ar:"التجميع الشرطي والتقارير",en:"Conditional aggregation & reports"},
    skills:["SUMIFS/COUNTIFS","ageing buckets","conditional formatting","charts"], sheetsEquivalent:"SUMIFS + QUERY in Sheets",
    task:{brief:{ar:"تقادم ذمم: فوق 90 = 12000 ومخصص 10%",en:"Ageing over-90 and 10% allowance"},expected:[{key:"over90",value:12000},{key:"allowance",value:1200}],formulaPatterns:["SUMIFS"]},
    video:{minutes:8,screens:"chart insert, conditional formatting"}, certificateEvidence:"Excel intermediate: conditional reports" },
  { id:"pivot", level:"advanced", title:{ar:"PivotTable احترافي",en:"Professional PivotTable"},
    skills:["pivot fields","calculated fields","slicers/timeline","grouping dates","pivot charts"], sheetsEquivalent:"Sheets pivot table editor",
    task:{brief:{ar:"مبيعات حسب الفرع من جدول 6 صفوف: فرع أ = 35000",en:"Sales by branch pivot: branch A = 35000"},expected:[{key:"branch_a",value:35000},{key:"grand",value:80000}],formulaPatterns:["PIVOT"]},
    video:{minutes:10,screens:"PivotTable Fields pane, slicers"}, certificateEvidence:"Excel advanced: PivotTable analysis" },
  { id:"power-query", level:"advanced", title:{ar:"Power Query: استيراد وتحويل",en:"Power Query: import & transform"},
    skills:["import CSV/folder","unpivot","merge/append queries","types & errors","refresh"], sheetsEquivalent:"Sheets IMPORTDATA/QUERY + Apps Script note (no Power Query equivalent — honest label)",
    task:{brief:{ar:"دمج ملفين وتنظيف: صفوف نظيفة 5 وإجمالي 95000",en:"Merge+clean two files: 5 rows, total 95000"},expected:[{key:"rows",value:5},{key:"total",value:95000}],formulaPatterns:["POWERQUERY"]},
    video:{minutes:12,screens:"Power Query Editor ribbon"}, certificateEvidence:"Excel advanced: Power Query ETL" },
  { id:"dashboard", level:"professional", title:{ar:"داش بورد تنفيذي",en:"Executive dashboard"},
    skills:["KPI cards","dynamic charts","slicers","conditional icons","one-page layout"], sheetsEquivalent:"Sheets dashboard + Looker Studio link",
    task:{brief:{ar:"KPI: مبيعات 80000، هامش 25% = ربح 20000",en:"KPI sales 80000, 25% margin profit 20000"},expected:[{key:"profit",value:20000}],formulaPatterns:["SUM","*25%"]},
    video:{minutes:12,screens:"dashboard sheet, slicer connections"}, certificateEvidence:"Excel professional: executive dashboard" },
  { id:"financial-model", level:"professional", title:{ar:"نمذجة مالية وميزانية",en:"Financial modelling & budget"},
    skills:["assumptions block","3-statement links","scenarios/Goal Seek","variance analysis","checks & audit"], sheetsEquivalent:"Sheets model + named ranges",
    task:{brief:{ar:"انحراف موازنة: فعلي 195600 - موازنة 178000 = 17600",en:"Budget variance 195600-178000=17600"},expected:[{key:"variance",value:17600}],formulaPatterns:["SUM","MAX"]},
    video:{minutes:14,screens:"model structure, scenario manager"}, certificateEvidence:"Excel professional: financial modelling" },
];
export const excelLevelProgress = (doneIds: string[]) =>
  (["beginner","intermediate","advanced","professional"] as ExcelLevel[]).map(level => {
    const mods = EXCEL_CURRICULUM.filter(m => m.level === level);
    return { level, done: mods.filter(m => doneIds.includes(m.id)).length, total: mods.length };
  });
