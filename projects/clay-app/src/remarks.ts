/** What /clay/remarks.json answers (F-024-T02): the mock's version and its remarks, `gone` when the part is. */
export interface RemarksState {
  version: string;
  remarks: {
    id: string;
    part: string;
    by: string;
    day: string;
    text: string;
    gone?: true;
    answered?: { by: string; day: string; note?: string };
  }[];
}
