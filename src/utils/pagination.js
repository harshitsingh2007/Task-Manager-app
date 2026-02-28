function paginateItems(items, rawPage, rawLimit) {
  const total = items.length;
  const page = Math.max(1, Number.parseInt(rawPage, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(rawLimit, 10) || 10));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return {
    items: items.slice(start, start + limit),
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

module.exports = { paginateItems };
