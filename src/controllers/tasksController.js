const Task = require('../models/Task');
const { paginateItems } = require('../utils/pagination');
const { parsePositiveId, validateTaskPayload } = require('../utils/taskValidators');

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

    const { title, description, completed = false, priority = 'medium' } = validation.data;
    const newTask = new Task(this.currentId++, title, description, completed, priority);
    this.tasks.push(newTask);
    return res.status(201).json(newTask);
  }

  getAllTasks(req, res) {
    const { completed, priority, q, page, limit } = req.query || {};
    let filtered = [...this.tasks];

    if (completed !== undefined) {
      const filterStatus = completed === 'true' || completed === true;
      filtered = filtered.filter((task) => task.completed === filterStatus);
    }

    if (priority !== undefined) {
      const targetPriority = String(priority).toLowerCase();
      filtered = filtered.filter((task) => task.priority === targetPriority);
    }

    if (typeof q === 'string' && q.trim().length > 0) {
      const term = q.trim().toLowerCase();
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(term) ||
          task.description.toLowerCase().includes(term),
      );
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
