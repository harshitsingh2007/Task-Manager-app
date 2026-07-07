const express = require('express');
const TasksController = require('../controllers/tasksController');

const router = express.Router();
const tasksController = new TasksController();

router.get('/stats', tasksController.getStats.bind(tasksController));
router.post('/bulk-complete', tasksController.bulkCompleteTasks.bind(tasksController));
router.post('/', tasksController.createTask.bind(tasksController));
router.get('/', tasksController.getAllTasks.bind(tasksController));
router.get('/:id', tasksController.getTaskById.bind(tasksController));
router.put('/:id', tasksController.updateTask.bind(tasksController));
router.patch('/:id/toggle', tasksController.toggleTask.bind(tasksController));
router.delete('/:id', tasksController.deleteTask.bind(tasksController));

module.exports = router;
