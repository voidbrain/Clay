/*
 * The files Clay's first page lists (F-022-T01): the mocks (`*.page.json`) and boards (`*.board.json`) under
 * `docs/design/` of each project a solution names (🚦 Coordinator's `.solution.json`), and those in the folders the
 * owner adds. Which solution and folders: a settings file on the owner's Mac, never in Git (README, "The first page").
 * Read only. The page knows a file by its key, never by its path; links are not followed, so nothing outside is listed.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { parseBoardFile } from '../../clay/src/spec/board.ts';
import { validatePageSpec } from '../../clay/src/spec/spec.ts';
import type { Library, LibraryFile } from '../src/library.ts';

/** The owner's settings: `{ "solution": "<.solution.json>", "folders": ["<folder>"] }`, both optional. */
export const SETTINGS = join(homedir(), '.config', 'clay', 'settings.json');

const LISTED_FILE = /\.(page|board)\.json$/;
/** Folders inside a listed folder are read this deep, so that a large folder named by mistake ends. */
const DEPTH = 4;

interface Found {
  group: string;
  feature: string;
  path: string;
}

const keyOf = (path: string) => createHash('sha256').update(path).digest('hex').slice(0, 16);
const codeOf = (e: unknown) => (e as NodeJS.ErrnoException).code ?? (e as Error).message;
const fromHome = (path: string) => resolve(path.replace(/^~(?=\/|$)/, homedir()));
const isText = (value: unknown): value is string => typeof value === 'string';

/** The listed files under `folder`, a real path; a link in it is neither a file nor a folder here. */
function walk(folder: string, problems: string[], depth = DEPTH): string[] {
  try {
    return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
      const path = join(folder, entry.name);
      if (entry.isDirectory())
        return depth > 0 && !entry.name.startsWith('.') && entry.name !== 'node_modules'
          ? walk(path, problems, depth - 1)
          : [];
      return entry.isFile() && LISTED_FILE.test(entry.name) ? [path] : [];
    });
  } catch (e) {
    problems.push(`${folder} cannot be read (${codeOf(e)}).`);
    return [];
  }
}

const realPath = (path: string) => {
  try {
    return realpathSync(path);
  } catch {
    return undefined;
  }
};

/** The files of the solution's projects: docs/design/ of each one that is on this Mac. */
function ofSolution(file: string, problems: string[]): Found[] {
  let projects: { path: string; label: string; emoji?: unknown }[];
  try {
    const solution = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
    projects = [{ ...solution, path: '.' }, ...(solution['repositories'] as object[])] as never;
    if (!projects.every((p) => isText(p.path) && isText(p.label))) throw new Error('no projects');
  } catch (e) {
    problems.push(`The solution file ${file} cannot be read (${codeOf(e)}).`);
    return [];
  }
  return projects.flatMap(({ path, label, emoji }) => {
    const project = realPath(resolve(dirname(file), path));
    if (!project) return [];
    const design = join(project, 'docs', 'design');
    // Missing, or a link that leads elsewhere.
    if (realPath(design) !== design) return [];
    return walk(design, problems).map((found) => {
      const [feature, ...rest] = relative(design, found).split(sep);
      return {
        group: isText(emoji) ? `${emoji} ${label}` : label,
        feature: rest.length ? feature! : '',
        path: found,
      };
    });
  });
}

function ofFolder(folder: string, problems: string[]): Found[] {
  const real = realPath(folder);
  if (!real) {
    problems.push(`The folder ${folder} does not exist.`);
    return [];
  }
  const group = `📁 ${basename(dirname(folder))}/${basename(folder)}`;
  return walk(real, problems).map((path) => ({ group, feature: '', path }));
}

/** Every listed file, once, as the settings name them now. */
function find(settings: string, problems: string[]): Found[] {
  let named: { solution?: unknown; folders?: unknown };
  try {
    named = JSON.parse(readFileSync(settings, 'utf8')) as object;
  } catch (e) {
    // No settings yet is the empty page, not a problem.
    if (codeOf(e) !== 'ENOENT')
      problems.push(`The settings file ${settings} cannot be read (${codeOf(e)}).`);
    return [];
  }
  const { solution, folders = [] } = named ?? {};
  if (
    (solution !== undefined && !isText(solution)) ||
    !Array.isArray(folders) ||
    !folders.every(isText)
  ) {
    problems.push(`The settings file ${settings} takes a "solution" path and a "folders" list.`);
    return [];
  }
  const all = [
    ...(solution ? ofSolution(fromHome(solution), problems) : []),
    ...folders.flatMap((folder) => ofFolder(fromHome(folder), problems)),
  ];
  const seen = new Set<string>();
  return all.filter(({ path }) => !seen.has(path) && seen.add(path));
}

function describe({ path, feature }: Found): LibraryFile {
  const kind = path.endsWith('.board.json') ? 'board' : 'page';
  const file: LibraryFile = { key: keyOf(path), title: basename(path), kind, feature, changed: 0 };
  try {
    file.changed = statSync(path).mtimeMs;
    const value = JSON.parse(readFileSync(path, 'utf8')) as { title?: unknown } | null;
    if (isText(value?.title) && value.title) file.title = value.title;
    const checked =
      kind === 'board' ? parseBoardFile(JSON.stringify(value)) : validatePageSpec(value);
    if (!checked.ok) file.problem = checked.errors[0]!;
  } catch (e) {
    file.problem = e instanceof SyntaxError ? 'not valid JSON' : `cannot be read (${codeOf(e)})`;
  }
  return file;
}

/** The first page's list: a group per project or folder with files, the newest change first. */
export function readLibrary(settings: string): Library {
  const problems: string[] = [];
  const groups = new Map<string, LibraryFile[]>();
  for (const found of find(settings, problems))
    groups.set(found.group, [...(groups.get(found.group) ?? []), describe(found)]);
  const newest = (files: LibraryFile[]) => Math.max(...files.map((f) => f.changed));
  return {
    groups: [...groups]
      .map(([name, files]) => ({ name, files: files.sort((a, b) => b.changed - a.changed) }))
      .sort((a, b) => newest(b.files) - newest(a.files)),
    problems,
  };
}

/** The paths of all listed files. */
export const listedPaths = (settings: string): string[] =>
  find(settings, []).map(({ path }) => path);

/** The path of a listed file; undefined for any other key. */
export function pathOf(settings: string, key: string): string | undefined {
  return listedPaths(settings).find((path) => keyOf(path) === key);
}
