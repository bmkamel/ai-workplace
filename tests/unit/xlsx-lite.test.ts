import { describe, expect, it } from "vitest";
import { buildXlsx, readXlsxToCsv } from "@/lib/xlsx-lite";

describe("xlsx-lite (replaces vulnerable xlsx package)", () => {
  it("writes a real OOXML zip and reads it back", async () => {
    const bytes = buildXlsx(["الاسم", "Amount"], [["أحمد, س", 1050], ["plain", -2.5]], "Sheet1");
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    const csv = await readXlsxToCsv(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
    );
    expect(csv).toBe('الاسم,Amount\n"أحمد, س",1050\nplain,-2.5');
  });
  it("escapes XML in text cells", async () => {
    const bytes = buildXlsx(["A"], [['<b>&"x"</b>']], "S");
    const csv = await readXlsxToCsv(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
    );
    expect(csv).toContain('"<b>&""x""</b>"');
  });
  it("rejects non-xlsx input", async () => {
    await expect(readXlsxToCsv(new ArrayBuffer(8))).rejects.toThrow();
  });
});
