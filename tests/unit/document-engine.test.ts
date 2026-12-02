import { describe, expect, it } from "vitest";
import {
  buildFinancialReport,
  buildMemo,
  buildPresentation,
  documentToMarkdown,
  presentationToMarkdown,
} from "@/lib/document-engine";

describe("document-engine", () => {
  it("builds a financial report with correct calculations", () => {
    const doc = buildFinancialReport({
      companyName: "TestCo",
      period: "2026-Q4",
      revenue: 1000000,
      expenses: 750000,
      assets: 5000000,
      liabilities: 2000000,
      equity: 3000000,
      lang: "en",
    });
    expect(doc.title).toContain("TestCo");
    expect(doc.sections).toHaveLength(3);
    expect(doc.sections[0].content).toContain("2500.00");
  });

  it("builds Arabic financial report", () => {
    const doc = buildFinancialReport({
      companyName: "شركة اختبار",
      period: "2026-Q4",
      revenue: 1000000,
      expenses: 500000,
      assets: 3000000,
      liabilities: 1000000,
      equity: 2000000,
      lang: "ar",
    });
    expect(doc.title).toContain("شركة اختبار");
    expect(doc.sections[0].heading).toBe("ملخص تنفيذي");
  });

  it("builds a memo", () => {
    const doc = buildMemo({
      to: "CFO",
      from: "Accountant",
      subject: "Monthly Close",
      body: "Please review the attached statements.",
      date: "2026-12-01",
    });
    expect(doc.title).toBe("Monthly Close");
    expect(doc.sections).toHaveLength(4);
  });

  it("converts document to markdown", () => {
    const doc = buildMemo({
      to: "Manager",
      from: "Staff",
      subject: "Test",
      body: "Content here.",
      date: "2026-01-01",
    });
    const md = documentToMarkdown(doc);
    expect(md).toContain("# Test");
    expect(md).toContain("Content here.");
  });

  it("builds a presentation", () => {
    const pres = buildPresentation({
      title: "Q4 Review",
      author: "Finance Team",
      sections: [
        { title: "Revenue", points: ["Up 15%", "New clients: 23"] },
        { title: "Expenses", points: ["Down 5%", "Cost optimization"] },
      ],
    });
    expect(pres.slides).toHaveLength(4);
    expect(pres.slides[0].layout).toBe("title");
    expect(pres.slides[3].layout).toBe("blank");
  });

  it("converts presentation to markdown", () => {
    const pres = buildPresentation({
      title: "Test",
      author: "Me",
      sections: [{ title: "Slide", points: ["Point 1"] }],
    });
    const md = presentationToMarkdown(pres);
    expect(md).toContain("Slide 1");
    expect(md).toContain("Point 1");
  });
});
