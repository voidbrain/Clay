/*
 * What a version folder of the installed app holds, made the same way by the installer (app-install.ts) and by the build
 * file NERV's Update button runs (app-build.ts, F-022-T03).
 */
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** What launchd starts, in a version folder. */
export const PROGRAM = 'projects/clay-app/cli/serve.ts';
/** What NERV's Update runs from the running version folder, named in app.json as `build`. */
export const BUILD_FILE = 'projects/clay-app/cli/app-build.ts';
/** What it needs to run beside the built page: its sources, the file formats they check and Bricks' rules. */
const PARTS = [
  'projects/clay-app/package.json',
  'projects/clay-app/cli',
  'projects/clay/package.json',
  'projects/clay/src/spec',
  'node_modules/@voidbrain/bricks',
];

/** Copies a built checkout (`from`, with its dist/ made) into `folder`. app.json goes first: it says whose folder this is. */
export function copyVersion(
  from: string,
  folder: string,
  { checkout, commit, port }: { checkout: string; commit: string; port: number },
): void {
  mkdirSync(folder, { recursive: true });
  const { version } = JSON.parse(readFileSync(join(from, 'package.json'), 'utf8')) as {
    version: string;
  };
  const app = {
    contract: 1,
    id: 'clay',
    name: 'Clay',
    icon: '🗿',
    what: { en: 'Mocks and boards of your projects', it: 'Bozze e lavagne dei tuoi progetti' },
    version: `${version}+${commit.slice(0, 7)}`,
    source: { checkout, commit },
    address: `http://127.0.0.1:${port}`,
    runs: 'on-demand',
    build: BUILD_FILE,
    data: 'elsewhere',
  };
  writeFileSync(join(folder, 'app.json'), `${JSON.stringify(app, null, 2)}\n`);
  for (const part of PARTS) cpSync(join(from, part), join(folder, part), { recursive: true });
  cpSync(join(from, 'dist/clay-app/browser'), join(folder, 'page'), { recursive: true });
}
