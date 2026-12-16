import { settings, type SapState } from "./sap-posting";

// Local practice feedback only. Derive progress from linked, posted lines.
// No credentials or persistent grades are issued by the browser.
export function practiceChecks(state: SapState) {
  const posted = state.documents.filter((d) => d.status === "posted" && !d.reversalOf);
  const payment = (kind: "vendor" | "customer", type: "KR" | "RE" | "RV" | "DR") =>
    posted.some(
      (d) =>
        d.docType === type &&
        d.lines.some(
          (l) =>
            l.kind === kind &&
            l.cleared &&
            posted.some(
              (p) =>
                p.docNumber === l.clearingDocNumber &&
                p.docType === (kind === "vendor" ? "KZ" : "DZ"),
            ),
        ),
    );
  const rent = posted.some(
    (d) =>
      d.docType === "KR" &&
      d.lines.some(
        (l) =>
          l.account === "6020" && l.dc === "D" && l.amountCents === 1000 * settings(state).factor,
      ),
  );
  return [
    {
      task: "FB50 · 6020 / 2020",
      done: posted.some(
        (d) =>
          d.docType === "SA" &&
          d.lines.some((l) => l.account === "6020" && l.dc === "D") &&
          d.lines.some((l) => l.account === "2020" && l.dc === "C"),
      ),
    },
    { task: "FB60 · 1,000", done: rent },
    { task: "ME21N → MIGO → MIRO → F-53", done: payment("vendor", "RE") },
    { task: "VA01 → VL01N → VF01 → F-28", done: payment("customer", "RV") },
  ];
}
