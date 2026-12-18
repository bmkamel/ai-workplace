import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const header = readFileSync(
  new URL("../../src/components/site/SiteHeader.tsx", import.meta.url),
  "utf8",
);

describe("BMK Nexus header link", () => {
  it("links the interface icon to bmknexus.com safely", () => {
    expect(header).toContain('href="https://bmknexus.com"');
    expect(header).toContain('target="_blank"');
    expect(header).toContain('rel="noopener noreferrer"');
    expect(header).toContain("Building2");
    expect(header).toContain("الانتقال إلى منصة BMK Nexus");
  });

  it("keeps the link responsive in the header and mobile menu", () => {
    expect(header).toContain('<span className="hidden sm:inline">BMK Nexus</span>');
    expect(header.match(/https:\/\/bmknexus\.com/g)).toHaveLength(2);
  });
});
