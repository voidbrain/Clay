/*
 * npm run clay:sketch-eval -- [--model gemma4:26b] [--keep <folder>] (docs/design/sketch-evaluation.md): renders each
 * invented sketch (sketch-cases.ts) in Chromium, asks the local model to read it, and prints one scored line per case
 * and the totals as a Markdown table. --keep also writes each picture and the model's answer there.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { SKETCH_CASES, scoreSketch, sketchSvg, type SketchScore } from './sketch-cases.ts';
import { askSketchModel, sketchBoard, SKETCH_MODEL } from './sketch.ts';

const { values } = parseArgs({
  options: { model: { type: 'string', default: SKETCH_MODEL }, keep: { type: 'string' } },
});
const model = values.model;
if (values.keep) mkdirSync(values.keep, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 720 } });
const rows: (SketchScore & { seconds: number })[] = [];
try {
  for (const c of SKETCH_CASES) {
    await page.setContent(`<html><body style="margin:0">${sketchSvg(c)}</body></html>`);
    const png = await page.screenshot();
    const started = Date.now();
    const reply = await askSketchModel(png, model);
    const seconds = Math.round((Date.now() - started) / 1000);
    const { result } = sketchBoard(reply, c.id, c.id, { width: 800, height: 720 });
    if (values.keep) {
      writeFileSync(join(values.keep, `${c.id}.png`), png);
      writeFileSync(join(values.keep, `${c.id}.reply.json`), reply);
    }
    rows.push({ ...scoreSketch(c, result.ok ? result.file : null), seconds });
  }
} finally {
  await browser.close();
}

const sum = (k: keyof SketchScore) => rows.reduce((n, r) => n + Number(r[k]), 0);
const line = (cells: (string | number)[]) => `| ${cells.join(' | ')} |`;
console.log(`Model ${model}, ${new Date().toISOString().slice(0, 10)}\n`);
console.log(line(['Case', 'Valid', 'Found', 'Extra', 'Kind', 'Group', 'Placed', 'Seconds']));
console.log(line(Array(8).fill('---')));
for (const r of rows)
  console.log(
    line([
      r.case,
      r.valid ? 'yes' : 'no',
      `${r.found}/${r.expected}`,
      r.extra,
      r.kind,
      r.group,
      r.placed,
      r.seconds,
    ]),
  );
console.log(
  line([
    '**Total**',
    `${sum('valid')}/${rows.length}`,
    `${sum('found')}/${sum('expected')}`,
    sum('extra'),
    sum('kind'),
    sum('group'),
    sum('placed'),
    rows.reduce((n, r) => n + r.seconds, 0),
  ]),
);
