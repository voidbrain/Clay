/*
 * The page spec format, version 1 (F-001-T01): a page written as 🧱 Bricks parts with invented data, so it can be
 * agreed on before it is built, rendered for real (F-001-T02) and edited by agents through validated operations
 * (F-001-T03). A spec is JSON in Git. Framework-free: no Angular imports here, so the MCP server reads it too.
 *
 * A part names a Bricks selector (`bx-…`) and gives its inputs as JSON data; `text` is projected content and
 * `children` are parts inside it. A part no Bricks part covers yet says why in `proposed`: it becomes a Bricks record
 * (Bricks first), never a Clay copy. Whether a selector and its inputs exist in Bricks is the renderer's check.
 * Data in a spec is invented, never a consuming project's real data.
 */

/** JSON data: what an input of a part takes. */
export type SpecValue =
  string | number | boolean | null | SpecValue[] | { [key: string]: SpecValue };

export interface SpecPart {
  /** Unique in the spec, kebab-case: operations and the compare view name a part by it. */
  id: string;
  /** A Bricks selector, for example `bx-card` or `bx-data-table`. */
  part: string;
  /** Input name (camelCase) → invented value. */
  inputs?: Record<string, SpecValue>;
  /** Projected text content. */
  text?: string;
  /** Parts inside this one, in order. */
  children?: SpecPart[];
  /** The slot of the part around it that it goes into, by Bricks' name: `bx-card-meta`. Without it: the body. */
  slot?: string;
  /** Set when no Bricks part fits yet: why this new part is needed. */
  proposed?: string;
  /** The column (from 1) of the page this part stands in, once `columns` apply; only for a part of the page. */
  column?: number;
}

export interface PageSpec {
  version: 1;
  kind: 'page';
  /** Kebab-case; the file is named `<id>.page.json`. */
  id: string;
  title: string;
  description?: string;
  /**
   * The width in px the content has on the real page once that page is `page` px wide, for a panel in a column. A
   * narrower frame gives it the frame's whole width, and so does a spec without it.
   */
  content?: { width: number; page: number };
  /**
   * From a frame `from` px wide, the parts stand side by side in `count` columns, each in the `column` it names (the
   * first without one); narrower, they stand one below the other in the order of `parts`.
   */
  columns?: { count: number; from: number };
  parts: SpecPart[];
}

export const PAGE_SPEC_LIMITS = {
  title: 120,
  description: 500,
  text: 2000,
  proposed: 500,
  /** The narrowest and widest content or page, in px: the sizes a mock opens at. */
  width: [200, 3840],
  /** The fewest and most columns of a page. */
  columns: [2, 4],
  parts: 200,
  depth: 8,
} as const;

export type PageSpecResult = { ok: true; spec: PageSpec } | { ok: false; errors: string[] };

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SELECTOR = /^bx-[a-z0-9]+(-[a-z0-9]+)*$/;
const SLOT = /^bx[a-zA-Z0-9-]+$/;
const INPUT = /^[a-z][a-zA-Z0-9]*$/;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isData(v: unknown): boolean {
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return true;
  if (typeof v === 'number') return Number.isFinite(v);
  if (Array.isArray(v)) return v.every(isData);
  return isRecord(v) && Object.values(v).every(isData);
}

/** Checks a value is a version 1 page spec; every error names its path. */
export function validatePageSpec(value: unknown): PageSpecResult {
  if (!isRecord(value)) return { ok: false, errors: ['spec: must be an object'] };
  const errors: string[] = [];
  const ids = new Set<string>();
  let count = 0;
  const known = (obj: Record<string, unknown>, path: string, keys: readonly string[]) => {
    for (const k of Object.keys(obj))
      if (!keys.includes(k)) errors.push(`${path}${k}: unknown field`);
  };
  const text = (v: unknown, path: string, min: number, max: number) => {
    if (typeof v !== 'string' || v.length < min || v.length > max)
      errors.push(`${path}: must be ${min} to ${max} characters`);
  };
  let columns: { count: number } | undefined;
  const part = (p: unknown, path: string, depth: number): void => {
    count++;
    if (!isRecord(p)) {
      errors.push(`${path}: must be an object`);
      return;
    }
    known(p, `${path}.`, [
      'id',
      'part',
      'inputs',
      'text',
      'children',
      'slot',
      'proposed',
      'column',
    ]);
    if (typeof p['id'] !== 'string' || !KEBAB.test(p['id']))
      errors.push(`${path}.id: must be kebab-case`);
    else if (ids.has(p['id'])) errors.push(`${path}.id: repeats "${p['id']}"`);
    else ids.add(p['id']);
    if (typeof p['part'] !== 'string' || !SELECTOR.test(p['part']))
      errors.push(`${path}.part: must be a Bricks selector (bx-…)`);
    if (p['inputs'] !== undefined) {
      if (!isRecord(p['inputs'])) errors.push(`${path}.inputs: must be an object`);
      else
        for (const [name, v] of Object.entries(p['inputs'])) {
          if (!INPUT.test(name))
            errors.push(`${path}.inputs.${name}: must be a camelCase input name`);
          if (!isData(v)) errors.push(`${path}.inputs.${name}: must be JSON data`);
        }
    }
    if (p['text'] !== undefined) text(p['text'], `${path}.text`, 1, PAGE_SPEC_LIMITS.text);
    if (p['proposed'] !== undefined)
      text(p['proposed'], `${path}.proposed`, 1, PAGE_SPEC_LIMITS.proposed);
    if (p['slot'] !== undefined) {
      if (depth === 1) errors.push(`${path}.slot: only a part inside another goes into a slot`);
      else if (typeof p['slot'] !== 'string' || !SLOT.test(p['slot']))
        errors.push(`${path}.slot: must be a Bricks slot's name (bx-card-meta)`);
    }
    if (p['column'] !== undefined) {
      const c = p['column'];
      if (depth > 1) errors.push(`${path}.column: only a part of the page goes into a column`);
      else if (!columns) errors.push(`${path}.column: the spec has no columns`);
      else if (typeof c !== 'number' || !Number.isInteger(c) || c < 1 || c > columns.count)
        errors.push(
          `${path}.column: must be a whole number from 1 to ${columns.count} (columns.count)`,
        );
    }
    if (p['children'] !== undefined) {
      if (!Array.isArray(p['children']) || p['children'].length === 0)
        errors.push(`${path}.children: must be a list of parts`);
      else if (depth >= PAGE_SPEC_LIMITS.depth)
        errors.push(`${path}.children: deeper than ${PAGE_SPEC_LIMITS.depth} levels`);
      else p['children'].forEach((c, i) => part(c, `${path}.children[${i}]`, depth + 1));
    }
  };

  known(value, '', [
    'version',
    'kind',
    'id',
    'title',
    'description',
    'content',
    'columns',
    'parts',
  ]);
  if (value['version'] !== 1) errors.push('version: must be 1');
  if (value['kind'] !== 'page') errors.push('kind: must be "page"');
  if (typeof value['id'] !== 'string' || !KEBAB.test(value['id']))
    errors.push('id: must be kebab-case');
  text(value['title'], 'title', 1, PAGE_SPEC_LIMITS.title);
  if (value['description'] !== undefined)
    text(value['description'], 'description', 1, PAGE_SPEC_LIMITS.description);
  const content = value['content'];
  if (content !== undefined && !isRecord(content)) errors.push('content: must be an object');
  else if (content) {
    known(content, 'content.', ['width', 'page']);
    const [min, max] = PAGE_SPEC_LIMITS.width;
    const inRange = (v: unknown): v is number => typeof v === 'number' && v >= min && v <= max;
    const { width, page } = content;
    if (!inRange(width)) errors.push(`content.width: must be a number from ${min} to ${max}`);
    if (!inRange(page)) errors.push(`content.page: must be a number from ${min} to ${max}`);
    else if (inRange(width) && width > page)
      errors.push('content.width: cannot be wider than content.page');
  }
  const cols = value['columns'];
  if (cols !== undefined && !isRecord(cols)) errors.push('columns: must be an object');
  else if (cols) {
    known(cols, 'columns.', ['count', 'from']);
    const [fewest, most] = PAGE_SPEC_LIMITS.columns;
    const [min, max] = PAGE_SPEC_LIMITS.width;
    const { count, from } = cols;
    if (typeof count === 'number' && Number.isInteger(count) && count >= fewest && count <= most)
      columns = { count };
    else errors.push(`columns.count: must be a whole number from ${fewest} to ${most}`);
    if (typeof from !== 'number' || from < min || from > max)
      errors.push(`columns.from: must be a number from ${min} to ${max}`);
  }
  const parts = value['parts'];
  if (!Array.isArray(parts) || parts.length === 0 || parts.length > PAGE_SPEC_LIMITS.parts)
    errors.push(`parts: must hold 1 to ${PAGE_SPEC_LIMITS.parts} parts`);
  else parts.forEach((p, i) => part(p, `parts[${i}]`, 1));
  if (count > PAGE_SPEC_LIMITS.parts)
    errors.push(`parts: must hold 1 to ${PAGE_SPEC_LIMITS.parts} parts`);

  return errors.length ? { ok: false, errors } : { ok: true, spec: value as unknown as PageSpec };
}
