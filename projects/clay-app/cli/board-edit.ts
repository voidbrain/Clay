/*
 * The one way a board file on disk is edited (B-005-T01): by the open page through its server and by an agent through
 * the MCP server's edit_board. Each runs in a process of its own, so an edit is applied to the file as it is now, and
 * applied again when the file changed before the result was written.
 */
import { chmodSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import {
  applyBoardFileOps,
  parseBoardFile,
  serializeBoardFile,
  type BoardFile,
} from '../../clay/src/spec/board.ts';

/**
 * Applies Bricks' board operations to the file, all or nothing; a refusal gives its reason and writes nothing. The
 * result is written beside the file, with its mode, and renamed, so a failed write leaves the file whole and no temp
 * file behind. A dry run (F-004-T04) returns the result, or the refusal, and writes nothing.
 */
export function editBoardFile(
  path: string,
  ops: readonly unknown[],
  dryRun = false,
): { ok: true; file: BoardFile } | { ok: false; reason: string } {
  const temp = `${path}.${process.pid}.saving`;
  for (;;) {
    const text = readFileSync(path, 'utf8');
    const board = parseBoardFile(text);
    if (!board.ok)
      return { ok: false, reason: `the file does not load: ${board.errors.join('; ')}` };
    if (board.file.readOnly) return { ok: false, reason: `board "${board.file.id}" is read-only` };
    const edited = applyBoardFileOps(board.file, ops);
    if (!edited.ok || dryRun) return edited;
    try {
      writeFileSync(temp, serializeBoardFile(edited.file));
      chmodSync(temp, statSync(path).mode & 0o777);
      if (readFileSync(path, 'utf8') === text) {
        renameSync(temp, path);
        return edited;
      }
    } finally {
      rmSync(temp, { force: true });
    }
  }
}
