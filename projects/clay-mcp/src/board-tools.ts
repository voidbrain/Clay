/*
 * The board tools (F-001-T08): agents list, read, create and edit board files (`<id>.board.json`, F-002-T01)
 * through Bricks' board operations (applyBoardFileOps), as they edit page specs. Every operation is attributed to
 * the agent (`by: "agent"`, set by the server); the operations of one call apply all or nothing.
 */
import { dryRun, type Args } from './operations.ts';

const id = {
  type: 'string',
  description: 'The board id (kebab-case; the file is <id>.board.json)',
};
const schema = (properties: Args, required: string[]) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
});

export const BOARD_TOOLS = [
  {
    name: 'list_boards',
    description:
      'Lists the boards in the boards folder: id and title, or the errors of a file that does not load.',
    inputSchema: schema({}, []),
  },
  {
    name: 'read_board',
    description: 'Reads one board.',
    inputSchema: schema({ id }, ['id']),
  },
  {
    name: 'create_board',
    description: 'Writes a new board; refused when the id is taken or the board is invalid.',
    inputSchema: schema(
      {
        board: {
          type: 'object',
          description:
            'A version 1 board file: { version: 1, kind: "board", id, title, readOnly, items, links } with invented data only',
        },
        dryRun,
      },
      ['board'],
    ),
  },
  {
    name: 'edit_board',
    description:
      'Applies Bricks board operations in order, all or nothing: add {item}, connect {link}, move {id, x, y}, group {ids, group (null: none)}, label {id, label}. Each is attributed to the agent; a read-only board is refused.',
    inputSchema: schema(
      {
        id,
        ops: {
          type: 'array',
          minItems: 1,
          maxItems: 100,
          items: {
            type: 'object',
            description:
              '{ op: "add" | "connect" | "move" | "group" | "label" | "resize" | "describe" | "arrow", … }',
          },
        },
        dryRun,
      },
      ['id', 'ops'],
    ),
  },
] as const;

/** The operations as the agent's: `by` is always "agent"; a value that is not an object goes on to be refused. */
export const byAgent = (ops: unknown): unknown =>
  Array.isArray(ops)
    ? ops.map((o: unknown) =>
        typeof o === 'object' && o !== null && !Array.isArray(o) ? { ...o, by: 'agent' } : o,
      )
    : ops;
