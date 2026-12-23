/*
 * The program launchd starts for the installed app (F-022-T02, app-install.ts): the first page and its files. The
 * launchd file names its settings file, its built page and its port in CLAY_SETTINGS, _PAGE and _PORT.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIRST_PAGE, serveMock } from './server.ts';

const { CLAY_SETTINGS, CLAY_PAGE, CLAY_PORT } = process.env;
const app = join(import.meta.dirname, '..', '..', '..', 'app.json');
const { version } = JSON.parse(readFileSync(app, 'utf8')) as { version: string };
const server = await serveMock(CLAY_PAGE!, {
  ...FIRST_PAGE,
  port: Number(CLAY_PORT),
  settings: CLAY_SETTINGS!,
  version,
});
console.log(`Clay ${version} on http://127.0.0.1:${CLAY_PORT}`);

// A save in hand is finished; a browser's idle connection is not waited for. launchd allows 20 seconds.
process.once('SIGTERM', () => {
  server.close(() => process.exit(0));
  server.closeIdleConnections();
  setTimeout(() => server.closeAllConnections(), 15_000).unref();
});
