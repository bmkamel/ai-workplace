import { useServerFn } from "@tanstack/react-start";
import { submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import { sapDocumentToLedgerEvent } from "@/lib/sap-evidence";
import type { SapDocument, SapState } from "@/lib/sap-posting";
import { useSubmissionId } from "@/components/use-submission-id";

/**
 * Persist a just-posted SAP document as server-regraded practice evidence.
 * The browser ledger alone is not evidence; without this the transcript
 * journal/invoice counts stay at zero for an SAP-only journey.
 */
export function useSapEvidence() {
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  return async (state: SapState, doc: SapDocument | undefined, screenId: string) => {
    if (!doc) return;
    const event = sapDocumentToLedgerEvent(state, doc, screenId);
    if (!event) return;
    const payload = { kind: "erp" as const, system: "sap", events: [event] };
    await saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } });
    submission.reset();
  };
}
