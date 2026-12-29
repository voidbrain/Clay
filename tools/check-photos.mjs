#!/usr/bin/env node
// The owner's sketch photos stay private (AGENTS, "Privacy"): no photo file is tracked. Fixtures are invented sketches, kept
// as data or drawings, never as a camera file. A folder may be listed in .harness.json "private.photoFolders" (icons, say).
//   node tools/check-photos.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PHOTO = /\.(?:jpe?g|heic|heif|png|webp|gif|tiff?|bmp|dng|raw|cr2|nef|arw)$/i;

/** The tracked files that are photos and stand outside every listed folder. */
export const photoFiles = (files, folders = []) =>
  files.filter((f) => PHOTO.test(f) && !folders.some((d) => f.startsWith(d.endsWith('/') ? d : `${d}/`)));

const direct = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (direct) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const stamp = join(root, '.harness.json');
  const folders = (existsSync(stamp) && JSON.parse(readFileSync(stamp, 'utf8')).private?.photoFolders) || [];
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const found = photoFiles(tracked.split('\0').filter(Boolean), folders);
  for (const f of found) console.log(`${f}: a photo file; the owner's sketch photos are never committed`);
  console.log(found.length ? `${found.length} photo file(s).` : 'No photo file.');
  process.exitCode = found.length ? 1 : 0;
}
