/*
 * npm run clay:compare -- <page spec> --url <built page> [--theme …] [--mode …] [--sizes …] [--port …] (README,
 * "Compare with the built page"): builds clay-app, takes the screenshots into .clay/compare/<spec name>/ and serves
 * the compare view until Ctrl-C. Run it before a build and again after: the view shows both.
 */
import { spawnSync } from 'node:child_process';
import { basename, join } from 'node:path';
import { captureCompare, checkPageSpec, COMPARE_USAGE, parseCompareArgs } from './capture.ts';

const parsed = parseCompareArgs(process.argv.slice(2));
if (!parsed.ok) {
  console.error(`${parsed.error}\n${COMPARE_USAGE}`);
  process.exit(2);
}
const spec = checkPageSpec(parsed.options.file);
if (!spec.ok) {
  console.error(`${parsed.options.file}:\n${spec.errors.join('\n')}`);
  process.exit(2);
}
const workspace = join(import.meta.dirname, '..', '..', '..');
const ng = join(workspace, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
const build = spawnSync(process.execPath, [ng, 'build', 'clay-app'], {
  cwd: workspace,
  stdio: 'inherit',
});
if (build.status !== 0) process.exit(build.status ?? 1);

const o = parsed.options;
const dir = join(workspace, '.clay', 'compare', basename(o.file, '.page.json'));
const source = parsed.url ?? `screenshots in ${basename(parsed.shots ?? '')}`;
await captureCompare(join(workspace, 'dist', 'clay-app', 'browser'), o, source, dir, parsed);
console.log(
  `Clay: ${basename(o.file)} beside ${source} at ${o.sizes.join(' and ')} px on http://127.0.0.1:${o.port}/?compare (screenshots in ${dir}; Ctrl-C stops it)`,
);
