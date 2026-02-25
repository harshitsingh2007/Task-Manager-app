class Task {
  constructor(id, title, description, completed = false, priority = 'medium') {
    this.id = id;
    this.title = title;
    this.description = description;
    this.completed = Boolean(completed);
    this.priority = priority;
    this.createdAt = new Date();
    this.updatedAt = this.createdAt;
  }

  update({ title, description, completed, priority }) {
    if (title !== undefined) this.title = title;
    if (description !== undefined) this.description = description;
    if (completed !== undefined) this.completed = Boolean(completed);
    if (priority !== undefined) this.priority = priority;
    this.updatedAt = new Date();
    return this;
  }
}

module.exports = Task;
