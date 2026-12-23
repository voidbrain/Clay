/*
 * npm run app -- install | start | stop | uninstall: Clay as an installed app (app-install.ts; README, "Clay as an
 * installed app").
 */
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import {
  APP_LABEL,
  APP_PORT,
  install,
  start,
  stop,
  uninstall,
  type AppOptions,
} from './app-install.ts';
import { SETTINGS } from './library.ts';

const options: AppOptions = {
  repo: join(import.meta.dirname, '..', '..', '..'),
  home: homedir(),
  settings: SETTINGS,
  label: APP_LABEL,
  port: APP_PORT,
  node: process.execPath,
  run: (program, args, cwd) => {
    const { status, stdout } = spawnSync(program, args, { cwd, encoding: 'utf8' });
    return { status, stdout: stdout ?? '' };
  },
  patienceMs: 30_000,
};
const address = `http://127.0.0.1:${APP_PORT}`;

try {
  switch (process.argv[2]) {
    case 'install': {
      const { version, running } = await install(options);
      console.log(
        `Clay ${version} is installed and ${running ? `runs on ${address}` : 'off, as before'}`,
      );
      console.log(`It lists the mocks and boards of the folders in ${SETTINGS}`);
      break;
    }
    case 'start':
      await start(options);
      console.log(`Clay runs on ${address}`);
      break;
    case 'stop':
      await stop(options);
      console.log('Clay is off');
      break;
    case 'uninstall':
      await uninstall(options);
      console.log('Clay is removed; your settings, mocks and boards are as they were');
      break;
    default:
      console.error('Usage: npm run app -- install | start | stop | uninstall');
      process.exitCode = 2;
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
