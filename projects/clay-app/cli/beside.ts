/*
 * The one place that names what Clay saves beside a mock (F-024-T12): `<id>.page.approval.json`,
 * `<id>.board.remarks.json`. The kind stays in the name, so a page and a board of one name each have their own;
 * test/beside.test.ts refuses such a name built anywhere else.
 */
export const besideMock = (mock: string, what: 'approval' | 'remarks'): string =>
  mock.replace(/\.json$/, `.${what}.json`);

/** Where an approval was saved before F-024-T12, one for both kinds. Read, never written. */
export const oldApprovalPath = (mock: string): string =>
  mock.replace(/\.(page|board)\.json$/, '.approval.json');
