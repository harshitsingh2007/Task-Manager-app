const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TasksController = require('../src/controllers/tasksController');

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    send(payload = null) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('TasksController', () => {
  it('creates, filters, updates, toggles, and deletes tasks', () => {
    const controller = new TasksController();

    const createRes1 = createMockRes();
    controller.createTask(
      { body: { title: 'Design schema', description: 'Define indexes', priority: 'high' } },
      createRes1,
    );
    assert.equal(createRes1.statusCode, 201);
    assert.equal(createRes1.body.id, 1);

    const createRes2 = createMockRes();
    controller.createTask(
      { body: { title: 'Write docs', description: 'Update API examples', priority: 'low' } },
      createRes2,
    );
    assert.equal(createRes2.statusCode, 201);

    const filterRes = createMockRes();
    controller.getAllTasks({ query: { priority: 'high', q: 'schema' } }, filterRes);
    assert.equal(filterRes.body.length, 1);
    assert.equal(filterRes.body[0].title, 'Design schema');

    const toggleRes = createMockRes();
    controller.toggleTask({ params: { id: '1' } }, toggleRes);
    assert.equal(toggleRes.statusCode, 200);
    assert.equal(toggleRes.body.completed, true);

    const statsRes = createMockRes();
    controller.getStats({}, statsRes);
    assert.deepEqual(statsRes.body, {
      total: 2,
      completed: 1,
      pending: 1,
      byPriority: { low: 1, medium: 0, high: 1 },
    });

    const delRes = createMockRes();
    controller.deleteTask({ params: { id: '2' } }, delRes);
    assert.equal(delRes.statusCode, 204);
  });

  it('returns 400 for malformed IDs and 404 for missing tasks', () => {
    const controller = new TasksController();

    const badIdRes = createMockRes();
    controller.getTaskById({ params: { id: 'not-a-number' } }, badIdRes);
    assert.equal(badIdRes.statusCode, 400);

    const missingRes = createMockRes();
    controller.updateTask({ params: { id: '999' }, body: { title: 'Nope' } }, missingRes);
    assert.equal(missingRes.statusCode, 404);
  });
});
