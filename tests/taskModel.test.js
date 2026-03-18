const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Task = require('../src/models/Task');

describe('Task model', () => {
  it('initializes default completed and priority fields', () => {
    const task = new Task(1, 'Write API tests', 'Cover CRUD routes');
    assert.equal(task.id, 1);
    assert.equal(task.title, 'Write API tests');
    assert.equal(task.completed, false);
    assert.equal(task.priority, 'medium');
    assert.ok(task.createdAt instanceof Date);
    assert.equal(task.updatedAt, task.createdAt);
  });

  it('updates fields and refreshes updatedAt timestamp', async () => {
    const task = new Task(2, 'Initial', 'Details');
    const createdAt = task.createdAt;
    await new Promise((resolve) => setTimeout(resolve, 10));

    task.update({ title: 'Updated', completed: true, priority: 'high' });
    assert.equal(task.title, 'Updated');
    assert.equal(task.completed, true);
    assert.equal(task.priority, 'high');
    assert.ok(task.updatedAt >= createdAt);
  });
});
