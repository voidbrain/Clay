/*
 * The owner's remarks on the parts of an open mock (F-024-T02), read and answered by the agent that changes the mock.
 * They are a file beside the mock (`<id>.remarks.json`), never part of the spec. A remark names the part (a page's part
 * id, a board's item id), the mock's version (the hash of F-024-T03), its author and its day. A remark whose part is
 * gone from the mock stays in the file and is listed as `gone`.
 */
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { mockVersion } from './approval.ts';

/** The largest remark request a page sends: a part id and a remark of at most MAX_TEXT characters, with room for escapes. */
export const MAX_REMARK_REQUEST = 4_000;
/** The longest remark text. */
export const MAX_TEXT = 1_000;

export interface Remark {
  id: string;
  part: string;
  version: string;
  by: string;
  day: string;
  text: string;
  answered?: { by: string; day: string; note?: string };
}

/** A remark as listed: `gone` when the mock no longer has its part. */
export type ListedRemark = Remark & { gone?: true };

export type RemarkResult = { ok: true } | { ok: false; status: 400 | 404; reason: string };

/** The file that holds a mock's remarks, beside it. */
export const remarksPath = (mock: string): string =>
  mock.replace(/\.(page|board)\.json$/, '.remarks.json');

/** The ids of the mock's parts: those of a page (at any depth), the items of a board. */
function partIds(mockText: string): Set<string> {
  const ids = new Set<string>();
  const walk = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const p of list as { id?: unknown; children?: unknown }[]) {
      if (typeof p?.id === 'string') ids.add(p.id);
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
  return ids;
}

function readSaved(mock: string): Remark[] {
  const path = remarksPath(mock);
  if (!existsSync(path)) return [];
  const saved = JSON.parse(readFileSync(path, 'utf8')) as { remarks?: Remark[] };
  return Array.isArray(saved.remarks) ? saved.remarks : [];
}

/** Writes through a temporary file and a rename, so a reader never sees half a file. */
function save(mock: string, remarks: Remark[]) {
  const path = remarksPath(mock);
  const record = { version: 1, source: basename(mock), remarks };
  writeFileSync(`${path}.tmp`, `${JSON.stringify(record, null, 2)}\n`);
  renameSync(`${path}.tmp`, path);
}

/** The mock's version now and its remarks, each marked `gone` when its part is no longer in the mock. */
export function listRemarks(mock: string): { version: string; remarks: ListedRemark[] } {
  const text = readFileSync(mock, 'utf8');
  const ids = partIds(text);
  return {
    version: mockVersion(text),
    remarks: readSaved(mock).map((r) => (ids.has(r.part) ? r : { ...r, gone: true as const })),
  };
}

/**
 * Adds a remark as `by`. Refused, with the files untouched, when the request is anything but `{ part, text }` or the
 * mock has no such part.
 */
export function addRemark(
  mock: string,
  request: unknown,
  by: string,
  now = new Date(),
): RemarkResult {
  const asked = request && typeof request === 'object' ? (request as Record<string, unknown>) : {};
  const keys = Object.keys(asked);
  if (keys.length !== 2 || typeof asked['part'] !== 'string' || typeof asked['text'] !== 'string')
    return { ok: false, status: 400, reason: 'The request holds only a part and text.' };
  const text = asked['text'].trim();
  if (!text || text.length > MAX_TEXT)
    return { ok: false, status: 400, reason: `The remark text is 1 to ${MAX_TEXT} characters.` };
  const mockText = readFileSync(mock, 'utf8');
  if (!partIds(mockText).has(asked['part']))
    return { ok: false, status: 404, reason: `This mock has no part "${asked['part']}".` };
  const remarks = readSaved(mock);
  const next = Math.max(0, ...remarks.map((r) => Number(/^r-(\d+)$/.exec(r.id)?.[1] ?? 0))) + 1;
  remarks.push({
    id: `r-${next}`,
    part: asked['part'],
    version: mockVersion(mockText),
    by,
    day: now.toISOString().slice(0, 10),
    text,
  });
  save(mock, remarks);
  return { ok: true };
}

/** Marks a remark answered by `by`, with an optional note; refused when the mock has no such remark. */
export function answerRemark(
  mock: string,
  remark: string,
  by: string,
  note?: string,
  now = new Date(),
): RemarkResult {
  const remarks = readSaved(mock);
  const found = remarks.find((r) => r.id === remark);
  if (!found) return { ok: false, status: 404, reason: `no remark "${remark}"` };
  found.answered = {
    by,
    day: now.toISOString().slice(0, 10),
    ...(note ? { note } : {}),
  };
  save(mock, remarks);
  return { ok: true };
}
