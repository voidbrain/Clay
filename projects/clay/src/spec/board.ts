/*
 * The board file format, version 1 (F-002-T01): a board kept in Git as `docs/design/<feature>/<id>.board.json`, drawn on
 * 🧱 Bricks' board surface (boxes, notes, groups and arrows). The board itself is Bricks' board props, checked by
 * Bricks' `boardProps`; every edit goes through Bricks' validated `applyBoardOps`, never a free change. The board is
 * Bricks' surface version 2 (F-054, for F-002-T05): it adds text labels, project cards, resizing and arrow styles and
 * sides to version 1's boxes, notes, groups and arrows, so a version 1 board stays valid.
 * Framework-free: no Angular imports here, so the MCP server reads it too.
 */
import {
  applyBoardOps,
  boardProps,
  type BoardItem,
  type BoardLink,
  type BoardSurface,
  type BoardVersion,
} from '@voidbrain/bricks/contract';

/** The Bricks board surface version a board file is drawn on. */
export const BOARD_SURFACE: BoardVersion = 2;

export interface BoardFile {
  version: 1;
  kind: 'board';
  /** Kebab-case; the file is named `<id>.board.json`. */
  id: string;
  title: string;
  /** A generated view: pan and zoom only. */
  readOnly: boolean;
  items: BoardItem[];
  links: BoardLink[];
}

export type BoardFileResult = { ok: true; file: BoardFile } | { ok: false; errors: string[] };

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Checks a value is a version 1 board file: its own fields, then the board by Bricks' rules. */
export function validateBoardFile(value: unknown): BoardFileResult {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    return { ok: false, errors: ['board: must be an object'] };
  const { version, kind, id, ...board } = value as Record<string, unknown>;
  const errors: string[] = [];
  if (version !== 1) errors.push('version: must be 1');
  if (kind !== 'board') errors.push('kind: must be "board"');
  if (typeof id !== 'string' || !KEBAB.test(id)) errors.push('id: must be kebab-case');
  let props: BoardSurface['props'] | undefined;
  try {
    props = boardProps(board, BOARD_SURFACE);
  } catch (e) {
    errors.push(`board: ${(e as Error).message}`);
  }
  if (errors.length || !props) return { ok: false, errors };
  return { ok: true, file: { version: 1, kind: 'board', id: id as string, ...props } };
}

/** Reads a board file's text. */
export function parseBoardFile(text: string): BoardFileResult {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['file: not valid JSON'] };
  }
  return validateBoardFile(value);
}

/** The text saved for a board file: two-space JSON with a final newline, so Git diffs stay small. */
export function serializeBoardFile(file: BoardFile): string {
  return JSON.stringify(file, null, 2) + '\n';
}

/** Applies Bricks board operations, all or nothing; the file passed in is never changed. */
export function applyBoardFileOps(
  file: BoardFile,
  ops: readonly unknown[],
): { ok: true; file: BoardFile } | { ok: false; reason: string } {
  const { title, readOnly, items, links } = file;
  const r = applyBoardOps({ title, readOnly, items, links }, ops, BOARD_SURFACE);
  return r.ok ? { ok: true, file: { ...file, ...r.props } } : r;
}
