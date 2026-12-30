/*
 * The remark tools (F-024-T02): an agent lists the owner's remarks on a mock and marks one answered. The remarks are
 * a file beside the mock (`<id>.page.remarks.json`, `<id>.board.remarks.json`); an answer is the only thing an agent writes there.
 */
import { MAX_TEXT } from '../../clay-app/cli/remarks.ts';

const id = {
  type: 'string',
  description: 'The mock id (kebab-case): a page <id>.page.json, or a board <id>.board.json',
};
const kind = {
  enum: ['page', 'board'],
  description: 'Which one, when a page and a board have the same id',
};
const schema = (properties: Record<string, unknown>, required: string[]) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
});

export const REMARK_TOOLS = [
  {
    name: 'list_remarks',
    description:
      "Lists the owner's remarks on the parts of a mock: id, part, the version the owner was shown, author, day, text, whether answered, and `gone` when the part is no longer in the mock. Also the mock's version now.",
    inputSchema: schema({ id, kind }, ['id']),
  },
  {
    name: 'answer_remark',
    description:
      'Marks one remark answered by the agent, with an optional note of what was done; refused when the mock has no such remark.',
    inputSchema: schema(
      {
        id,
        kind,
        remark: { type: 'string', description: 'The remark id, for example r-1' },
        note: {
          type: 'string',
          maxLength: MAX_TEXT,
          description: 'What was done, in a sentence (optional)',
        },
        dryRun: {
          type: 'boolean',
          description: 'true: check the call and return the answered remark without writing',
        },
      },
      ['id', 'remark'],
    ),
  },
] as const;
