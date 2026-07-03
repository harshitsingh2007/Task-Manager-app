const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);

function parsePositiveId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const parsed = Number.parseInt(rawId, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function validateTaskPayload(body = {}, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 2) {
      errors.push('Title must be a string with at least 2 characters.');
    } else {
      data.title = body.title.trim();
    }
  }

  if (!partial || body.description !== undefined) {
    if (typeof body.description !== 'string' || body.description.trim().length === 0) {
      errors.push('Description must be a non-empty string.');
    } else {
      data.description = body.description.trim();
    }
  }

  if (body.priority !== undefined) {
    const normalized = String(body.priority).toLowerCase();
    if (!VALID_PRIORITIES.has(normalized)) {
      errors.push('Priority must be one of: low, medium, high.');
    } else {
      data.priority = normalized;
    }
  }

  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') {
      errors.push('Completed must be a boolean.');
    } else {
      data.completed = body.completed;
    }
  }

  if (body.tags !== undefined) {
    if (!Array.isArray(body.tags)) {
      errors.push('Tags must be an array of strings.');
    } else {
      const normalizedTags = [];
      const seen = new Set();
      let hasInvalidTag = false;
      for (const rawTag of body.tags) {
        if (typeof rawTag !== 'string' || rawTag.trim().length === 0) {
          hasInvalidTag = true;
          break;
        }
        const normalized = rawTag.trim().toLowerCase();
        if (!seen.has(normalized)) {
          seen.add(normalized);
          normalizedTags.push(normalized);
        }
      }
      if (hasInvalidTag) {
        errors.push('Each tag must be a non-empty string.');
      } else if (normalizedTags.length > 8) {
        errors.push('Tasks may contain at most 8 unique tags.');
      } else {
        data.tags = normalizedTags;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data,
  };
}

function validateBulkIdsPayload(body = {}) {
  if (!Array.isArray(body.ids) || body.ids.length === 0) {
    return { valid: false, error: 'ids must be a non-empty array of positive integers.', ids: [] };
  }

  const parsedIds = [];
  const seen = new Set();
  for (const rawId of body.ids) {
    const id = parsePositiveId(rawId);
    if (id === null) {
      return { valid: false, error: 'Every entry in ids must be a positive integer.', ids: [] };
    }
    if (!seen.has(id)) {
      seen.add(id);
      parsedIds.push(id);
    }
  }

  return { valid: true, error: null, ids: parsedIds };
}

module.exports = {
  VALID_PRIORITIES,
  parsePositiveId,
  validateTaskPayload,
  validateBulkIdsPayload,
};
