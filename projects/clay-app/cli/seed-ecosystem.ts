/*
 * npm run clay:seed -- <solution checkout> <path>/<id>.board.json (README, "Ecosystem schema"): writes a new board with
 * one project card per repository in the checkout's `.solution.json` on origin/main (F-002-T05). It never overwrites
 * a board: the owner's drawing is kept.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { serializeBoardFile } from '../../clay/src/spec/board.ts';
import { solutionBoard } from './seed.ts';

const USAGE = 'Usage: npm run clay:seed -- <solution checkout> <path>/<id>.board.json';
const [checkout, out] = process.argv.slice(2);
const fail = (message: string) => {
  console.error(`${message}\n${USAGE}`);
  process.exit(2);
};
if (!checkout || !out || process.argv.length !== 4)
  fail('Give a solution checkout and a board path.');
const file = resolve(out!);
const id = basename(file).replace(/\.board\.json$/, '');
if (id === basename(file)) fail(`${out}: not a .board.json path.`);
if (existsSync(file)) fail(`${out}: already exists; Clay never overwrites a board.`);
let text = '';
try {
  text = execFileSync('git', ['-C', checkout!, 'show', 'origin/main:.solution.json'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
} catch {
  fail(`${checkout}: no .solution.json on origin/main (run git fetch there first).`);
}
const r = solutionBoard(text, id, 'Ecosystem');
if (!r.ok) fail(r.errors.join('\n'));
else {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, serializeBoardFile(r.file));
  console.log(
    `Clay: ${r.file.items.length} project cards in ${out}; open it with npm run clay:open -- ${out}`,
  );
}
