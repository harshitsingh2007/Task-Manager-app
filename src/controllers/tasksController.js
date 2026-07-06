const Task = require('../models/Task');
const { paginateItems } = require('../utils/pagination');
const { parsePositiveId, validateTaskPayload, validateBulkIdsPayload } = require('../utils/taskValidators');

const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 };

class TasksController {
  constructor() {
    this.tasks = [];
    this.currentId = 1;
  }

  createTask(req, res) {
    const validation = validateTaskPayload(req.body, { partial: false });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.errors[0], errors: validation.errors });
    }

    const { title, description, completed = false, priority = 'medium', tags = [] } = validation.data;
    const newTask = new Task(this.currentId++, title, description, completed, priority, tags);
    this.tasks.push(newTask);
    return res.status(201).json(newTask);
  }

  getAllTasks(req, res) {
    const { completed, priority, tag, q, sortBy, order = 'asc', page, limit } = req.query || {};
    let filtered = [...this.tasks];

    if (completed !== undefined) {
      const filterStatus = completed === 'true' || completed === true;
      filtered = filtered.filter((task) => task.completed === filterStatus);
    }

    if (priority !== undefined) {
      const targetPriority = String(priority).toLowerCase();
      filtered = filtered.filter((task) => task.priority === targetPriority);
    }

    if (typeof tag === 'string' && tag.trim().length > 0) {
      const targetTag = tag.trim().toLowerCase();
      filtered = filtered.filter((task) => Array.isArray(task.tags) && task.tags.includes(targetTag));
    }

    if (typeof q === 'string' && q.trim().length > 0) {
      const term = q.trim().toLowerCase();
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(term) ||
          task.description.toLowerCase().includes(term),
      );
    }

    if (sortBy === 'priority') {
      const dir = String(order).toLowerCase() === 'desc' ? -1 : 1;
      filtered.sort((a, b) => (PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]) * dir);
    } else if (sortBy === 'createdAt') {
      const dir = String(order).toLowerCase() === 'desc' ? -1 : 1;
      filtered.sort((a, b) => (new Date(a.createdAt) - new Date(b.createdAt)) * dir);
    }

    if (page !== undefined || limit !== undefined) {
      return res.status(200).json(paginateItems(filtered, page, limit));
    }

    return res.status(200).json(filtered);
  }

  getStats(_req, res) {
    const total = this.tasks.length;
    const completed = this.tasks.filter((task) => task.completed).length;
    const byPriority = { low: 0, medium: 0, high: 0 };

    for (const task of this.tasks) {
      if (byPriority[task.priority] !== undefined) {
        byPriority[task.priority] += 1;
      }
    }

    return res.status(200).json({
      total,
      completed,
      pending: total - completed,
      byPriority,
    });
  }

  getTaskById(req, res) {
    const taskId = parsePositiveId(req.params.id);
    if (taskId === null) {
      return res.status(400).json({ message: 'Invalid task id' });
    }

    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    return res.status(200).json(task);
  }

  updateTask(req, res) {
    const taskId = parsePositiveId(req.params.id);
    if (taskId === null) {
      return res.status(400).json({ message: 'Invalid task id' });
    }

    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const validation = validateTaskPayload(req.body, { partial: true });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.errors[0], errors: validation.errors });
    }

    task.update(validation.data);
    return res.status(200).json(task);
  }

  toggleTask(req, res) {
    const taskId = parsePositiveId(req.params.id);
    if (taskId === null) {
      return res.status(400).json({ message: 'Invalid task id' });
    }

    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.update({ completed: !task.completed });
    return res.status(200).json(task);
  }

  bulkCompleteTasks(req, res) {
    const validation = validateBulkIdsPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.error });
    }

    const idSet = new Set(validation.ids);
    const updatedTasks = [];
    for (const task of this.tasks) {
      if (idSet.has(task.id)) {
        task.update({ completed: true });
        updatedTasks.push(task);
      }
    }

    return res.status(200).json({
      updatedCount: updatedTasks.length,
      tasks: updatedTasks,
    });
  }

  deleteTask(req, res) {
    const taskId = parsePositiveId(req.params.id);
    if (taskId === null) {
      return res.status(400).json({ message: 'Invalid task id' });
    }

    const index = this.tasks.findIndex((t) => t.id === taskId);
    if (index === -1) {
      return res.status(404).json({ message: 'Task not found' });
    }

    this.tasks.splice(index, 1);
    return res.status(204).send();
  }
}

module.exports = TasksController;
