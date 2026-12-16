import { describe, expect, it } from "vitest";
import { firstNameOnly, formalAddress, formalGreeting } from "@/lib/preferred-name";
describe("preferred address", () => {
  it("uses first name only", () => expect(firstNameOnly("أحمد محمد علي")).toBe("أحمد"));
  it("formal titles", () => {
    expect(formalAddress({ preferredName: "أحمد", title: "ustadh" }, true)).toBe("أستاذ أحمد");
    expect(formalAddress({ preferredName: "سارة", title: "ustadha" }, true)).toBe("أستاذة سارة");
    expect(formalGreeting({ preferredName: "سارة", title: "ustadha" }, true)).toBe("مرحباً، أستاذة سارة");
  });
});
