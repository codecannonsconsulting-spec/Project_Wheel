const express        = require('express');
const router         = express.Router();
const taskController = require('../controllers/taskController');
const { validateUUID } = require('../middlewares/validateUUID');

// POST   /tasks
router.post('/', taskController.createTask);

// GET    /tasks/item/:id  (single task — before /:pillarId)
router.get('/item/:id', validateUUID('id'), taskController.getTaskById);

// GET    /tasks/:pillarId
router.get('/:pillarId', validateUUID('pillarId'), taskController.getTasksByPillar);

// PATCH  /tasks/:id
router.patch('/:id', validateUUID('id'), taskController.updateTask);

// PATCH  /tasks/:id/toggle
router.patch('/:id/toggle', validateUUID('id'), taskController.toggleTask);

// DELETE /tasks/:id
router.delete('/:id', validateUUID('id'), taskController.deleteTask);

module.exports = router;
