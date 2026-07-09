const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TasksController = require('../src/controllers/tasksController');
const { validateTaskPayload, validateBulkIdsPayload } = require('../src/utils/taskValidators');

function mockResponse() {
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
  };
  return res;
}

describe('tags validation and bulk completion', () => {
  it('normalizes unique lowercase tags and rejects non-array tags', () => {
    const valid = validateTaskPayload({
      title: 'Audit logs',
      description: 'Export auth events',
      tags: [' Security ', 'API', 'api'],
    });
    assert.equal(valid.valid, true);
    assert.deepEqual(valid.data.tags, ['security', 'api']);

    const invalid = validateTaskPayload({
      title: 'Audit logs',
      description: 'Export auth events',
      tags: 'security',
    });
    assert.equal(invalid.valid, false);
  });

  it('validates bulk task ID payloads', () => {
    assert.deepEqual(validateBulkIdsPayload({ ids: [1, '2', 2] }), {
      valid: true,
      error: null,
      ids: [1, 2],
    });
    assert.equal(validateBulkIdsPayload({ ids: [] }).valid, false);
    assert.equal(validateBulkIdsPayload({ ids: ['bad'] }).valid, false);
  });

  it('filters by tag, sorts by priority, and bulk-completes tasks', () => {
    const controller = new TasksController();
    controller.createTask(
      { body: { title: 'Low task', description: 'Docs', priority: 'low', tags: ['docs'] } },
      mockResponse(),
    );
    controller.createTask(
      { body: { title: 'High task', description: 'Auth fix', priority: 'high', tags: ['auth', 'urgent'] } },
      mockResponse(),
    );

    const tagRes = mockResponse();
    controller.getAllTasks({ query: { tag: 'AUTH' } }, tagRes);
    assert.equal(tagRes.body.length, 1);
    assert.equal(tagRes.body[0].title, 'High task');

    const sortRes = mockResponse();
    controller.getAllTasks({ query: { sortBy: 'priority', order: 'desc' } }, sortRes);
    assert.deepEqual(
      sortRes.body.map((t) => t.priority),
      ['high', 'low'],
    );

    const bulkRes = mockResponse();
    controller.bulkCompleteTasks({ body: { ids: [1, 2] } }, bulkRes);
    assert.equal(bulkRes.statusCode, 200);
    assert.equal(bulkRes.body.updatedCount, 2);
    assert.equal(controller.tasks.every((t) => t.completed), true);
  });
});
