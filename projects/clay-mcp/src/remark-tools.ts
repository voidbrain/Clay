/*
 * The remark tools (F-024-T02): an agent lists the owner's remarks on a mock and marks one answered. The remarks are
 * a file beside the mock (`<id>.remarks.json`); an answer is the only thing an agent writes there.
 */
const id = {
  type: 'string',
  description: 'The mock id (kebab-case): a page <id>.page.json, or a board <id>.board.json',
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
      "Lists the owner's remarks on the parts of a mock: id, part, version, author, day, text, whether answered, and `gone` when the part is no longer in the mock. Also the mock's version now.",
    inputSchema: schema({ id }, ['id']),
  },
  {
    name: 'answer_remark',
    description:
      'Marks one remark answered by the agent, with an optional note of what was done; refused when the mock has no such remark.',
    inputSchema: schema(
      {
        id,
        remark: { type: 'string', description: 'The remark id, for example r-1' },
        note: { type: 'string', description: 'What was done, in a sentence (optional)' },
      },
      ['id', 'remark'],
    ),
  },
] as const;
