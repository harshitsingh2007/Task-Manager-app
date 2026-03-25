const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { paginateItems } = require('../src/utils/pagination');
const { parsePositiveId, validateTaskPayload } = require('../src/utils/taskValidators');

describe('taskValidators', () => {
  it('parses strictly positive integer IDs and rejects invalid values', () => {
    assert.equal(parsePositiveId('12'), 12);
    assert.equal(parsePositiveId('0'), null);
    assert.equal(parsePositiveId('-3'), null);
    assert.equal(parsePositiveId('abc'), null);
    assert.equal(parsePositiveId('12abc'), null);
  });

  it('validates and trims task creation payloads', () => {
    const valid = validateTaskPayload({
      title: '  Ship REST endpoint  ',
      description: '  Add validation  ',
      priority: 'HIGH',
    });
    assert.equal(valid.valid, true);
    assert.equal(valid.data.title, 'Ship REST endpoint');
    assert.equal(valid.data.description, 'Add validation');
    assert.equal(valid.data.priority, 'high');

    const invalid = validateTaskPayload({ title: 'A', description: '', priority: 'urgent' });
    assert.equal(invalid.valid, false);
    assert.equal(invalid.errors.length, 3);
  });
});

describe('paginateItems', () => {
  it('returns sliced page and metadata bounds', () => {
    const items = Array.from({ length: 23 }, (_, idx) => idx + 1);
    const page2 = paginateItems(items, '2', '10');
    assert.deepEqual(page2.items, [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    assert.deepEqual(page2.meta, { total: 23, page: 2, limit: 10, totalPages: 3 });
  });
});
