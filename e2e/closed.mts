import type { Server } from 'node:http';

/** Closes a test's server at once: a browser's open connection otherwise keeps `close` waiting until the test times out. */
export const closed = (server: Server | undefined): Promise<void> =>
  new Promise((done) => {
    if (!server) return done();
    server.close(() => done());
    server.closeAllConnections();
  });
