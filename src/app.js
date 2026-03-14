const express = require('express');
const path = require('path');
const requestLogger = require('./middleware/requestLogger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const userRoutes = require('./routes/users');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(requestLogger);
app.use(express.static(path.join(__dirname, '../public')));

app.get('/', (_req, res) => {
  res.send('Task Manager API running');
});

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'task-manager-api' });
});

app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
