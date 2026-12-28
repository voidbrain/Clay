/*
 * The named operations agents use on page specs (F-001-T03). Each one changes a copy of the spec; the store writes
 * the result only when validatePageSpec accepts it, so an agent never edits a spec file freely. Board operations
 * are Bricks' own (board-tools.ts, F-001-T08).
 */
import { validatePageSpec, type PageSpec, type SpecPart } from '../../clay/src/spec/spec.ts';

export type Args = Record<string, unknown>;
export type Edit = { ok: true; spec: PageSpec } | { ok: false; reason: string };

const id = { type: 'string', description: 'The spec id (kebab-case; the file is <id>.page.json)' };
const partId = { type: 'string', description: 'The id of a part in the spec' };
const part = {
  type: 'object',
  description:
    'A part: { id, part: "bx-…" selector, inputs?, text?, children?, slot?, proposed? } with invented data only',
};
const place = {
  parent: { type: 'string', description: 'The part to put it inside; omitted: the page' },
  index: { type: 'integer', minimum: 0, description: 'Its position there; omitted: last' },
};
/** On every tool that writes (F-004-T04). */
export const dryRun = {
  type: 'boolean',
  description: 'true: checks the call and returns its result without writing the file',
};
const schema = (properties: Args, required: string[]) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
});

export const TOOLS = [
  {
    name: 'list_specs',
    description:
      'Lists the page specs in the folder: id and title, or the errors of a file that does not load.',
    inputSchema: schema({}, []),
  },
  {
    name: 'read_spec',
    description: 'Reads one page spec.',
    inputSchema: schema({ id }, ['id']),
  },
  {
    name: 'create_spec',
    description: 'Writes a new page spec; refused when the id is taken or the spec is invalid.',
    inputSchema: schema(
      { spec: { type: 'object', description: 'A version 1 page spec' }, dryRun },
      ['spec'],
    ),
  },
  {
    name: 'set_page',
    description:
      "Changes the page's title, description or content width (null removes the description or the width).",
    inputSchema: schema(
      {
        id,
        title: { type: 'string' },
        description: { type: ['string', 'null'] },
        content: {
          type: ['object', 'null'],
          description:
            'The width in px the content has once its page is `page` px wide, for a panel in a column: { width, page }',
        },
        dryRun,
      },
      ['id'],
    ),
  },
  {
    name: 'add_part',
    description: 'Adds a part on the page or inside another part.',
    inputSchema: schema({ id, part, ...place, dryRun }, ['id', 'part']),
  },
  {
    name: 'update_part',
    description:
      'Changes a part: inputs replaces all its inputs; text, proposed and slot (the slot of the part around it, such as bx-card-meta) set them, null removes them. Its id and children stay.',
    inputSchema: schema(
      {
        id,
        partId,
        part: { type: 'string', description: 'A new Bricks selector' },
        inputs: { type: 'object' },
        text: { type: ['string', 'null'] },
        proposed: { type: ['string', 'null'] },
        slot: { type: ['string', 'null'] },
        dryRun,
      },
      ['id', 'partId'],
    ),
  },
  {
    name: 'move_part',
    description:
      'Moves a part, with its children, on the page or inside another part; index counts positions after the part is taken out.',
    inputSchema: schema({ id, partId, ...place, dryRun }, ['id', 'partId']),
  },
  {
    name: 'remove_part',
    description: 'Removes a part and its children.',
    inputSchema: schema({ id, partId, dryRun }, ['id', 'partId']),
  },
] as const;

/** The list a part sits in, and its position there. */
function locate(parts: SpecPart[], target: string): { list: SpecPart[]; at: number } | null {
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]!;
    if (p.id === target) return { list: parts, at: i };
    const inner = p.children ? locate(p.children, target) : null;
    if (inner) return inner;
  }
  return null;
}

/** Inserts a part on the page or into a parent's children; the reason when the parent is missing. */
function insert(spec: PageSpec, p: SpecPart, args: Args): string | null {
  let list = spec.parts;
  if (args['parent'] !== undefined) {
    const found = locate(spec.parts, String(args['parent']));
    if (!found) return `no part "${String(args['parent'])}"`;
    const host = found.list[found.at]!;
    list = host.children ??= [];
  }
  const index = args['index'] === undefined ? list.length : Number(args['index']);
  if (!Number.isInteger(index) || index < 0 || index > list.length)
    return `index: must be 0 to ${list.length}`;
  list.splice(index, 0, p);
  return null;
}

function setOrDelete(obj: Record<string, unknown>, key: string, value: unknown) {
  if (value === undefined) return;
  if (value === null) delete obj[key];
  else obj[key] = value;
}

/** Applies one editing operation to a copy of `spec`, then validates the result. */
export function edit(current: PageSpec, name: string, args: Args): Edit {
  const spec = structuredClone(current);
  let reason: string | null = null;
  const target = () => {
    const found = locate(spec.parts, String(args['partId']));
    if (!found) reason = `no part "${String(args['partId'])}"`;
    return found;
  };
  switch (name) {
    case 'set_page':
      setOrDelete(spec as unknown as Args, 'title', args['title']);
      setOrDelete(spec as unknown as Args, 'description', args['description']);
      setOrDelete(spec as unknown as Args, 'content', args['content']);
      break;
    case 'add_part':
      if (typeof args['part'] !== 'object' || args['part'] === null || Array.isArray(args['part']))
        return { ok: false, reason: 'part: must be an object' };
      reason = insert(spec, structuredClone(args['part']) as SpecPart, args);
      break;
    case 'update_part': {
      const found = target();
      if (!found) break;
      const p = found.list[found.at]! as unknown as Args;
      if (args['part'] !== undefined) p['part'] = args['part'];
      if (args['inputs'] !== undefined) p['inputs'] = args['inputs'];
      setOrDelete(p, 'text', args['text']);
      setOrDelete(p, 'proposed', args['proposed']);
      setOrDelete(p, 'slot', args['slot']);
      break;
    }
    case 'move_part': {
      const found = target();
      if (!found) break;
      const [p] = found.list.splice(found.at, 1);
      if (args['parent'] !== undefined && locate([p!], String(args['parent']))) {
        reason = 'a part cannot move inside itself';
        break;
      }
      reason = insert(spec, p!, args);
      break;
    }
    case 'remove_part': {
      const found = target();
      if (!found) break;
      found.list.splice(found.at, 1);
      break;
    }
    default:
      return { ok: false, reason: `unknown operation ${name}` };
  }
  if (reason) return { ok: false, reason };
  pruneEmptyChildren(spec.parts);
  const checked = validatePageSpec(spec);
  return checked.ok ? checked : { ok: false, reason: checked.errors.join('; ') };
}

/** A part whose last child moved or was removed keeps no empty `children` list (the format refuses one). */
function pruneEmptyChildren(parts: SpecPart[]) {
  for (const p of parts) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.children)) continue;
    if (p.children.length === 0) delete p.children;
    else pruneEmptyChildren(p.children);
  }
}
