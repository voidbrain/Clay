/** A remark on a part of a mock (F-024-T02), as its file keeps it. */
export interface Remark {
  id: string;
  part: string;
  /** The mock's version the owner was shown (the hash of F-024-T03). */
  version: string;
  by: string;
  day: string;
  text: string;
  answered?: { by: string; day: string; note?: string };
}

/** A remark as listed: `gone` when the mock no longer has its part. */
export type ListedRemark = Remark & { gone?: true };

/** What /clay/remarks.json answers: the mock's version and parts now, and its remarks. */
export interface RemarksState {
  version: string;
  parts: { id: string; label: string }[];
  remarks: ListedRemark[];
}
