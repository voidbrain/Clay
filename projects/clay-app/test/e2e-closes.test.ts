import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const e2e = new URL('../../../e2e/', import.meta.url);

test('a browser test closes its server through closed(), which waits for no open connection', () => {
  const names = readdirSync(e2e).filter((n) => n.endsWith('.spec.mts'));
  assert.ok(names.length > 5);
  assert.deepEqual(
    names.filter((n) => /\bserver\??\.close\(/.test(readFileSync(new URL(n, e2e), 'utf8'))),
    [],
  );
});
