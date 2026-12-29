/*
 * The build file NERV's Update runs (F-022-T03): a scratch Git checkout, a stand-in `npm run build:app`, and the same
 * version folder the installer makes.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';

import { buildVersion, type Run } from '../cli/app-build.ts';

const ROOT = join(import.meta.dirname, '..', '..', '..');
// A hook or a job may point git at one repository by variable; the scratch checkout is its own.
for (const name of Object.keys(process.env)) if (name.startsWith('GIT_')) delete process.env[name];
const git = (cwd: string, ...args: string[]) => {
  const done = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
    cwd,
    encoding: 'utf8',
  });
  assert.equal(done.status, 0, done.stderr);
  return done.stdout.trim();
};
// Every file under a folder with its bytes.
const contents = (folder: string) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.parentPath.includes('/.git'))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort()
    .map((file) => [file, readFileSync(file, 'utf8')]);

function scratch(t: TestContext) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'clay build & co ')));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, 'checkout');
  for (const part of ['package.json', 'projects'])
    cpSync(join(ROOT, part), join(repo, part), { recursive: true });
  cpSync(
    join(ROOT, 'node_modules/@voidbrain/bricks'),
    join(repo, 'node_modules/@voidbrain/bricks'),
    {
      recursive: true,
    },
  );
  writeFileSync(join(repo, '.gitignore'), 'node_modules\ndist\n');
  git(repo, 'init', '-q');
  git(repo, 'add', '.');
  git(repo, 'commit', '-q', '-m', 'first');
  const commit = git(repo, 'rev-parse', 'HEAD');
  // The stand-in build makes the page of the sources it is run in, as `ng build` does.
  const builds: string[] = [];
  const run: Run = (command, args, cwd) => {
    if (command === 'npm') {
      builds.push(cwd!);
      const page = join(cwd!, 'dist/clay-app/browser');
      mkdirSync(page, { recursive: true });
      writeFileSync(
        join(page, 'index.html'),
        `<title>${readFileSync(join(cwd!, 'package.json'), 'utf8').length}</title>`,
      );
      return { status: 0 };
    }
    return { status: spawnSync(command, args, { cwd }).status };
  };
  return { dir, repo, commit, run, builds };
}

test('the build file makes the installer’s version folder from a commit and writes nothing in the checkout', (t) => {
  const { dir, repo, commit, run, builds } = scratch(t);
  // A later change that is not committed is not in the build.
  writeFileSync(join(repo, 'projects/clay-app/package.json'), '{"changed":true}');
  const before = contents(repo);
  const folder = join(dir, 'new version');
  buildVersion({ checkout: repo, commit, folder, port: 4310 }, run);

  assert.deepEqual(contents(repo), before, 'the checkout is as it was');
  assert.equal(builds.length, 1);
  assert.equal(existsSync(builds[0]!), false, 'the temporary folder is gone');
  assert.match(readFileSync(join(folder, 'page/index.html'), 'utf8'), /<title>/);
  assert.notEqual(
    readFileSync(join(folder, 'projects/clay-app/package.json'), 'utf8'),
    '{"changed":true}',
  );
  const app = JSON.parse(readFileSync(join(folder, 'app.json'), 'utf8'));
  assert.equal(app.source.commit, commit);
  assert.equal(app.source.checkout, repo);
  assert.equal(app.address, 'http://127.0.0.1:4310');
  assert.equal(app.build, 'projects/clay-app/cli/app-build.ts');
  assert.equal(existsSync(join(folder, app.build)), true, 'app.json names a file the folder holds');
});

test('a commit that does not build leaves no folder and no temporary files', (t) => {
  const { dir, repo, commit } = scratch(t);
  const folder = join(dir, 'new version');
  const failing: Run = (command) => ({ status: command === 'npm' ? 1 : 0 });
  assert.throws(
    () => buildVersion({ checkout: repo, commit, folder, port: 4310 }, failing),
    /npm run build:app failed/,
  );
  assert.equal(existsSync(folder), false);
});

test('a name that is not a full commit is refused before anything is run', (t) => {
  const { dir, repo, run } = scratch(t);
  assert.throws(
    () => buildVersion({ checkout: repo, commit: 'main', folder: join(dir, 'x'), port: 4310 }, run),
    /not a full commit/,
  );
});
