/*
 * NERV's Update button (nerv:F-265-T02, "Update") runs `<node> <version folder>/projects/clay-app/cli/app-build.ts
 * <new folder> <commit>`: this builds that commit in a temporary folder and leaves a version folder like the
 * installer's. Nothing is written in the checkout; it is only read (git archive, and its node_modules by a link).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { copyVersion } from './app-copy.ts';

export type Run = (command: string, args: string[], cwd?: string) => { status: number | null };

/** Builds `commit` of `checkout` into the new `folder`; `port` is the one the running version answers on. */
export function buildVersion(
  {
    checkout,
    commit,
    folder,
    port,
  }: { checkout: string; commit: string; folder: string; port: number },
  run: Run,
): void {
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`${commit} is not a full commit`);
  const temp = mkdtempSync(join(tmpdir(), 'clay-build-'));
  try {
    const [tar, source] = [join(temp, 'source.tar'), join(temp, 'source')];
    const step = (what: string, command: string, args: string[], cwd?: string) => {
      if (run(command, args, cwd).status !== 0) throw new Error(`${what} failed`);
    };
    step(`git archive ${commit}`, 'git', ['archive', '--format=tar', '-o', tar, commit], checkout);
    mkdirSync(source);
    step('unpacking the commit', 'tar', ['-xf', tar, '-C', source]);
    symlinkSync(join(checkout, 'node_modules'), join(source, 'node_modules'));
    step('npm run build:app', 'npm', ['run', 'build:app'], source);
    copyVersion(source, folder, { checkout, commit, port });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const [folder, commit] = process.argv.slice(2);
  try {
    if (!folder || !commit) throw new Error('Usage: app-build.ts <new folder> <commit>');
    // The running version's own app.json names the checkout and the port.
    const here = join(import.meta.dirname, '..', '..', '..');
    const app = JSON.parse(readFileSync(join(here, 'app.json'), 'utf8')) as {
      address: string;
      source: { checkout: string };
    };
    buildVersion(
      { checkout: app.source.checkout, commit, folder, port: Number(new URL(app.address).port) },
      (command, args, cwd) => spawnSync(command, args, { cwd, stdio: 'inherit' }),
    );
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  }
}
