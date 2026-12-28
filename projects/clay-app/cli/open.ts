/*
 * npm run clay:open -- <path> [--theme …] [--mode …] [--sizes …] [--port …] (README, "Open a mock"): builds
 * clay-app, then serves it with the file until Ctrl-C. Without a path it serves the first page, the mocks and boards
 * of the folders in the settings file (README, "The first page").
 */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { SETTINGS } from './library.ts';
import { FIRST_PAGE, parseOpenArgs, serveMock, USAGE } from './server.ts';

const argv = process.argv.slice(2);
const parsed = argv.length ? parseOpenArgs(argv) : undefined;
if (parsed && !parsed.ok) {
  console.error(`${parsed.error}\n${USAGE}`);
  process.exit(2);
}
const workspace = join(import.meta.dirname, '..', '..', '..');
const ng = join(workspace, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
const build = spawnSync(process.execPath, [ng, 'build', 'clay-app'], {
  cwd: workspace,
  stdio: 'inherit',
});
if (build.status !== 0) process.exit(build.status ?? 1);

const app = join(workspace, 'dist', 'clay-app', 'browser');
if (parsed) {
  const o = parsed.options;
  await serveMock(app, o);
  console.log(
    `Clay: ${o.versions.map((v) => v.label).join(' beside ')} in ${o.theme} ${o.mode} at ${o.sizes.join(' and ')} px on http://127.0.0.1:${o.port}/ (Ctrl-C stops it)`,
  );
} else {
  await serveMock(app, { ...FIRST_PAGE, settings: SETTINGS });
  console.log(
    `Clay: the mocks and boards of ${SETTINGS} on http://127.0.0.1:${FIRST_PAGE.port}/ (Ctrl-C stops it)`,
  );
}
