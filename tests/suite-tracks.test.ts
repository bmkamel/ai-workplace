import {describe,it,expect} from "vitest";import {SUITE_TRACKS,VALUE_LOOP} from "../src/data/suite-tracks";
describe("suite tracks",()=>{it("full suite + 8 ERP",()=>{expect(SUITE_TRACKS.length).toBe(14);expect(SUITE_TRACKS.filter(t=>t.id.startsWith("erp-")).length).toBe(8);});
it("every track embedded+tutor+evidence",()=>{for(const t of SUITE_TRACKS){expect(t.embeddedPractice).toBeTruthy();expect(t.tutor).toBeTruthy();expect(t.evidence).toBeTruthy();}});
it("value loop",()=>{expect(VALUE_LOOP.length).toBeGreaterThan(5);});});
