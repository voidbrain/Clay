/*
 * npm run clay:sketch -- <photo.png|.jpg> <path>/<id>.board.json [--model gemma4:26b] (README, "From a paper
 * sketch"): a local vision model reads the photo of a paper sketch and Clay writes the board (F-003-T02). The photo is
 * only read: keep it outside the repository (the owner's photos never enter Git). It never overwrites a board.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { serializeBoardFile } from '../../clay/src/spec/board.ts';
import { askSketchModel, imageSize, sketchBoard, SKETCH_MODEL } from './sketch.ts';

const USAGE =
  'Usage: npm run clay:sketch -- <photo.png|.jpg> <path>/<id>.board.json [--model gemma4:26b]';
const fail = (message: string): never => {
  console.error(`${message}\n${USAGE}`);
  process.exit(2);
};
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { model: { type: 'string', default: SKETCH_MODEL } },
});
const [photo, out] = positionals;
if (!photo || !out || positionals.length !== 2) fail('Give a photo and a board path.');
const file = resolve(out!);
const id = basename(file).replace(/\.board\.json$/, '');
if (id === basename(file)) fail(`${out}: not a .board.json path.`);
if (existsSync(file)) fail(`${out}: already exists; Clay never overwrites a board.`);
const bytes = readFileSync(photo!);
const size = imageSize(bytes) ?? fail(`${photo}: not a PNG or JPEG photo; convert it first.`);

// The board is as wide as the brief's desktop size, in the photo's proportions.
const board = { width: 1440, height: Math.round((1440 * size.height) / size.width) };
const reply = await askSketchModel(bytes, values.model);
const title = id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, ' ');
const { result, skipped } = sketchBoard(reply, id, title, board);
if (!result.ok) fail(`The model's answer is not a board: ${result.errors.join('; ')}`);
else {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, serializeBoardFile(result.file));
  console.log(
    `Clay: ${result.file.items.length} items in ${out}${skipped ? ` (${skipped} left out)` : ''}; check them with npm run clay:open -- ${out}`,
  );
}
