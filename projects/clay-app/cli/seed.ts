/*
 * The ecosystem schema board (F-002-T05): a new board with one 🧱 Bricks project card per repository of a solution
 * (🚦 Coordinator's `.solution.json`: its own repository first, then `repositories`), each with the repository's emoji
 * and label and an empty description for the owner to fill, laid out in a grid. The solution file is read where it
 * lives, never copied into Clay.
 */
import type { BoardItem } from '@voidbrain/bricks/contract';
import { validateBoardFile, type BoardFileResult } from '../../clay/src/spec/board.ts';

const COLUMNS = 4;
const CARD = { w: 240, h: 140, gap: 40 };

/** One project card per repository the solution names, in a grid; a board file, checked by Bricks' rules. */
export function solutionBoard(solutionText: string, id: string, title: string): BoardFileResult {
  let solution: unknown;
  try {
    solution = JSON.parse(solutionText);
  } catch {
    return { ok: false, errors: ['solution: not valid JSON'] };
  }
  const s = (solution ?? {}) as { repositories?: unknown };
  if (!Array.isArray(s.repositories))
    return { ok: false, errors: ['solution: repositories must be a list'] };
  const projects = [solution, ...s.repositories] as Record<string, unknown>[];
  const errors: string[] = [];
  const items: BoardItem[] = projects.map((p, i) => {
    if (typeof p?.['id'] !== 'string' || typeof p['label'] !== 'string')
      errors.push(`repository ${i}: needs an id and a label`);
    return {
      id: String(p?.['id']),
      kind: 'project',
      x: (i % COLUMNS) * (CARD.w + CARD.gap),
      y: Math.floor(i / COLUMNS) * (CARD.h + CARD.gap),
      w: CARD.w,
      h: CARD.h,
      label: String(p?.['label']),
      ...(typeof p?.['emoji'] === 'string' ? { icon: p['emoji'] } : {}),
      description: '',
    };
  });
  if (errors.length) return { ok: false, errors };
  return validateBoardFile({
    version: 1,
    kind: 'board',
    id,
    title,
    readOnly: false,
    items,
    links: [],
  });
}
