/** What /clay/approval.json says (F-024-T03): the mock's version now, and the approval when it was given for exactly that version. */
export type ApprovalState =
  | { approved: false; version: string }
  | { approved: true; version: string; day: string; by: string };
