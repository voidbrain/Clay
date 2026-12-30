/*
 * The owner's remarks on the parts of an open mock (F-024-T02), read and answered by the agent that changes the mock.
 * They are a file beside the mock (`<id>.page.remarks.json` or `<id>.board.remarks.json`), never part of the spec. A
 * remark names the part (a page's part id, a board's item id), the version the owner was shown (the hash of F-024-T03),
 * its author and its day. A remark whose part is gone from the mock stays in the file and is listed as `gone`.
 */
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import type { Remark, RemarksState } from '../src/remarks.ts';
import { VERSION, mockVersion } from './approval.ts';

/** The largest remark request a page sends: a part id, a version and MAX_TEXT characters, with room for escapes. */
export const MAX_REMARK_REQUEST = 4_000;
/** The longest remark, and the longest note of an answer. */
export const MAX_TEXT = 1_000;

export type RemarkResult = { ok: true } | { ok: false; status: 400 | 404; reason: string };
export type AnswerResult = { ok: true; remark: Remark } | { ok: false; reason: string };

/** The file that holds a mock's remarks, beside it: a page and a board of one name have each their own. */
export const remarksPath = (mock: string): string => mock.replace(/\.json$/, '.remarks.json');

/** The mock's parts: those of a page (at any depth), the items of a board with the words the owner knows them by. */
function partsOf(mockText: string): RemarksState['parts'] {
  const parts: RemarksState['parts'] = [];
  const walk = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const p of list as { id?: unknown; label?: unknown; children?: unknown }[]) {
      if (typeof p?.id === 'string')
        parts.push({
          id: p.id,
          label: typeof p.label === 'string' && p.label ? `${p.label} (${p.id})` : p.id,
        });
      walk(p?.children);
    }
  };
  try {
    const file = JSON.parse(mockText) as { parts?: unknown; items?: unknown };
    walk(file.parts);
    walk(file.items);
  } catch {
    // A mock that does not parse has no parts to name.
  }
  return parts;
}

const isRemark = (r: unknown): r is Remark =>
  ['id', 'part', 'version', 'by', 'day', 'text'].every(
    (key) => typeof (r as Record<string, unknown> | null)?.[key] === 'string',
  );

/** The saved remarks. A file that is not one throws: taken as empty, the next save would write over it. */
function readSaved(mock: string): Remark[] {
  const path = remarksPath(mock);
  if (!existsSync(path)) return [];
  let remarks: unknown;
  try {
    remarks = (JSON.parse(readFileSync(path, 'utf8')) as { remarks?: unknown } | null)?.remarks;
  } catch {
    // Said below.
  }
  if (!Array.isArray(remarks) || !remarks.every(isRemark))
    throw new Error(`${basename(path)} cannot be read as remarks: repair it or move it away`);
  return remarks;
}

/** Writes through a temporary file and a rename, so a reader never sees half a file. */
function save(mock: string, remarks: Remark[]) {
  const path = remarksPath(mock);
  const record = { version: 1, source: basename(mock), remarks };
  writeFileSync(`${path}.tmp`, `${JSON.stringify(record, null, 2)}\n`);
  renameSync(`${path}.tmp`, path);
}

/** The mock's version and parts now, and its remarks, each marked `gone` when its part is no longer in the mock. */
export function listRemarks(mock: string): RemarksState {
  const text = readFileSync(mock, 'utf8');
  const parts = partsOf(text);
  const ids = new Set(parts.map((p) => p.id));
  return {
    version: mockVersion(text),
    parts,
    remarks: readSaved(mock).map((r) => (ids.has(r.part) ? r : { ...r, gone: true as const })),
  };
}

/**
 * Adds a remark as `by`, on the version the owner was shown: an agent may have changed the mock since. Refused, with the
 * files untouched, when the request is anything but `{ part, text, version }` or the mock has no such part.
 */
export function addRemark(
  mock: string,
  request: unknown,
  by: string,
  now = new Date(),
): RemarkResult {
  const asked = request && typeof request === 'object' ? (request as Record<string, unknown>) : {};
  const { part, text: words, version } = asked;
  if (
    Object.keys(asked).length !== 3 ||
    typeof part !== 'string' ||
    typeof words !== 'string' ||
    typeof version !== 'string' ||
    !VERSION.test(version)
  )
    return {
      ok: false,
      status: 400,
      reason: 'The request holds only a part, a text and the version the mock was shown with.',
    };
  const text = words.trim();
  if (!text || text.length > MAX_TEXT)
    return { ok: false, status: 400, reason: `The remark text is 1 to ${MAX_TEXT} characters.` };
  if (!partsOf(readFileSync(mock, 'utf8')).some((p) => p.id === part))
    return { ok: false, status: 404, reason: `This mock has no part "${part}".` };
  const remarks = readSaved(mock);
  const next = Math.max(0, ...remarks.map((r) => Number(/^r-(\d+)$/.exec(r.id)?.[1] ?? 0))) + 1;
  remarks.push({ id: `r-${next}`, part, version, by, day: now.toISOString().slice(0, 10), text });
  save(mock, remarks);
  return { ok: true };
}

/** Marks a remark answered by `by`, with an optional note; refused when the mock has no such remark. */
export function answerRemark(
  mock: string,
  id: string,
  by: string,
  note?: string,
  dryRun = false,
  now = new Date(),
): AnswerResult {
  if (note !== undefined && note.length > MAX_TEXT)
    return { ok: false, reason: `note: at most ${MAX_TEXT} characters` };
  const remarks = readSaved(mock);
  const remark = remarks.find((r) => r.id === id);
  if (!remark) return { ok: false, reason: `no remark "${id}"` };
  remark.answered = { by, day: now.toISOString().slice(0, 10), ...(note ? { note } : {}) };
  if (!dryRun) save(mock, remarks);
  return { ok: true, remark };
}
