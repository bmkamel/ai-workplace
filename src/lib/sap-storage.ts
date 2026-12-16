import { PostingError, type SapState } from "./sap-posting";

// One replacement of a single storage key is the commit point. Serialize
// compare-and-replace across tabs. Never publish an optimistic React state.
export async function saveLedger(
  key: string,
  expected: string | null,
  next: SapState,
  storage: Pick<Storage, "getItem" | "setItem"> = localStorage,
  locks: Pick<LockManager, "request"> = navigator.locks,
) {
  const serialized = JSON.stringify(next);
  if (!locks) throw new PostingError("Saving requires Web Locks in a secure browser context");
  return locks.request(key, () => {
    if (storage.getItem(key) !== expected)
      throw new PostingError(
        "Ledger changed in another tab. Reload and check the document before retrying.",
      );
    storage.setItem(key, serialized);
    return serialized;
  });
}
