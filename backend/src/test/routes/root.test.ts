import { test } from 'node:test';
import assert from 'node:assert';
import { build } from '../helper';

test('health check endpoint', async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: '/'
  });
  
  const payload = JSON.parse(res.payload);
  assert.strictEqual(payload.status, 'ok');
  assert.strictEqual(payload.service, 'signal-watcher-api');
  assert.strictEqual(payload.version, '1.0.0');
  assert.ok(payload.timestamp);
  assert.ok(typeof payload.uptime === 'number');
});

test('health endpoint', async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: '/health'
  });
  
  const payload = JSON.parse(res.payload);
  assert.strictEqual(payload.status, 'healthy');
  assert.strictEqual(payload.checks.server, 'ok');
  assert.ok(payload.checks.timestamp);
});
