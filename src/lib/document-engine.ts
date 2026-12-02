/**
 * ECS-S06-07/08: document and presentation engine for virtual office.
 * Generates structured documents (reports, memos, presentations) using templates.
 */

export type DocumentSection = {
  heading: string;
  content: string;
  level: 1 | 2 | 3;
};

export type Document = {
  title: string;
  author: string;
  date: string;
  sections: DocumentSection[];
  metadata: Record<string, string>;
};

export type Slide = {
  title: string;
  bullets: string[];
  notes?: string;
  layout: "title" | "content" | "two-column" | "chart" | "blank";
};

export type Presentation = {
  title: string;
  author: string;
  date: string;
  slides: Slide[];
};

export function buildFinancialReport(params: {
  companyName: string;
  period: string;
  revenue: number;
  expenses: number;
  assets: number;
  liabilities: number;
  equity: number;
  lang: "en" | "ar";
}): Document {
  const { companyName, period, revenue, expenses, assets, liabilities, equity, lang } = params;
  const netIncome = revenue - expenses;
  const ar = lang === "ar";

  return {
    title: ar ? `التقرير المالي — ${companyName}` : `Financial Report — ${companyName}`,
    author: companyName,
    date: period,
    metadata: { type: "financial-report", currency: "SAR" },
    sections: [
      {
        heading: ar ? "ملخص تنفيذي" : "Executive Summary",
        content: ar
          ? `يغطي هذا التقرير الفترة ${period}. بلغت الإيرادات ${(revenue / 100).toFixed(2)} ريال وصافي الربح ${(netIncome / 100).toFixed(2)} ريال.`
          : `This report covers the period ${period}. Revenue was ${(revenue / 100).toFixed(2)} SAR with net income of ${(netIncome / 100).toFixed(2)} SAR.`,
        level: 1,
      },
      {
        heading: ar ? "قائمة الدخل" : "Income Statement",
        content: ar
          ? `الإيرادات: ${(revenue / 100).toFixed(2)}\nالمصروفات: ${(expenses / 100).toFixed(2)}\nصافي الربح: ${(netIncome / 100).toFixed(2)}`
          : `Revenue: ${(revenue / 100).toFixed(2)}\nExpenses: ${(expenses / 100).toFixed(2)}\nNet Income: ${(netIncome / 100).toFixed(2)}`,
        level: 1,
      },
      {
        heading: ar ? "المركز المالي" : "Balance Sheet",
        content: ar
          ? `الأصول: ${(assets / 100).toFixed(2)}\nالالتزامات: ${(liabilities / 100).toFixed(2)}\nحقوق الملكية: ${(equity / 100).toFixed(2)}`
          : `Assets: ${(assets / 100).toFixed(2)}\nLiabilities: ${(liabilities / 100).toFixed(2)}\nEquity: ${(equity / 100).toFixed(2)}`,
        level: 1,
      },
    ],
  };
}

export function buildMemo(params: {
  to: string;
  from: string;
  subject: string;
  body: string;
  date: string;
}): Document {
  return {
    title: params.subject,
    author: params.from,
    date: params.date,
    metadata: { type: "memo", to: params.to },
    sections: [
      { heading: "To", content: params.to, level: 2 },
      { heading: "From", content: params.from, level: 2 },
      { heading: "Subject", content: params.subject, level: 2 },
      { heading: "", content: params.body, level: 1 },
    ],
  };
}

export function buildPresentation(params: {
  title: string;
  author: string;
  sections: { title: string; points: string[] }[];
}): Presentation {
  const slides: Slide[] = [
    { title: params.title, bullets: [params.author, new Date().toISOString().slice(0, 10)], layout: "title" },
  ];
  for (const section of params.sections) {
    slides.push({ title: section.title, bullets: section.points, layout: "content" });
  }
  slides.push({ title: "Q&A", bullets: [], layout: "blank" });
  return {
    title: params.title,
    author: params.author,
    date: new Date().toISOString().slice(0, 10),
    slides,
  };
}

export function documentToMarkdown(doc: Document): string {
  let md = `# ${doc.title}\n\n`;
  md += `**${doc.author}** — ${doc.date}\n\n`;
  for (const section of doc.sections) {
    const prefix = "#".repeat(section.level + 1);
    if (section.heading) md += `${prefix} ${section.heading}\n\n`;
    md += `${section.content}\n\n`;
  }
  return md;
}

export function presentationToMarkdown(pres: Presentation): string {
  let md = "";
  for (let i = 0; i < pres.slides.length; i++) {
    const slide = pres.slides[i];
    md += `---\n## Slide ${i + 1}: ${slide.title}\n\n`;
    for (const bullet of slide.bullets) md += `- ${bullet}\n`;
    if (slide.notes) md += `\n> ${slide.notes}\n`;
    md += "\n";
  }
  return md;
}
