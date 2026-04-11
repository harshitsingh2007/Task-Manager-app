const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

describe('Express app wiring', () => {
  it('mounts health and task endpoints without binding a port on import', async () => {
    const server = app.listen(0);
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    try {
      const healthRes = await fetch(`${baseUrl}/health`);
      assert.equal(healthRes.status, 200);
      const healthJson = await healthRes.json();
      assert.equal(healthJson.status, 'ok');

      const createRes = await fetch(`${baseUrl}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Verify router', description: 'Live HTTP check' }),
      });
      assert.equal(createRes.status, 201);

      const listRes = await fetch(`${baseUrl}/api/tasks?page=1&limit=5`);
      assert.equal(listRes.status, 200);
      const listJson = await listRes.json();
      assert.equal(listJson.meta.total, 1);

      const notFoundRes = await fetch(`${baseUrl}/api/unknown`);
      assert.equal(notFoundRes.status, 404);
    } finally {
      server.close();
    }
  });
});
