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

  return {
    valid: errors.length === 0,
    errors,
    data,
  };
}

module.exports = {
  VALID_PRIORITIES,
  parsePositiveId,
  validateTaskPayload,
};
