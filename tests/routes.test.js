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
        body: JSON.stringify({
          title: 'Verify router',
          description: 'Live HTTP check',
          priority: 'high',
          tags: ['backend', 'ci'],
        }),
      });
      assert.equal(createRes.status, 201);
      const created = await createRes.json();

      const tagFilterRes = await fetch(`${baseUrl}/api/tasks?tag=ci&sortBy=priority&order=desc`);
      assert.equal(tagFilterRes.status, 200);
      const filteredTasks = await tagFilterRes.json();
      assert.equal(filteredTasks.length, 1);
      assert.equal(filteredTasks[0].id, created.id);

      const bulkRes = await fetch(`${baseUrl}/api/tasks/bulk-complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [created.id] }),
      });
      assert.equal(bulkRes.status, 200);
      const bulkJson = await bulkRes.json();
      assert.equal(bulkJson.updatedCount, 1);

      const listRes = await fetch(`${baseUrl}/api/tasks?page=1&limit=5`);
      assert.equal(listRes.status, 200);
      const listJson = await listRes.json();
      assert.equal(listJson.meta.total, 1);
      assert.equal(listJson.items[0].completed, true);

      const notFoundRes = await fetch(`${baseUrl}/api/unknown`);
      assert.equal(notFoundRes.status, 404);
    } finally {
      server.close();
    }
  });
});
