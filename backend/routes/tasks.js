const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/auth');

// Protect all task routes
router.use(authMiddleware);

router.get('/', taskController.getTasks);
router.post('/', taskController.createTask);
router.patch('/:taskId', taskController.updateTask);
router.delete('/:taskId', taskController.deleteTask);

// Comments sub-resource routes
router.get('/:taskId/comments', commentController.getComments);
router.post('/:taskId/comments', commentController.addComment);

// Activity sub-resource routes
router.get('/:taskId/activity', taskController.getTaskActivity);

module.exports = router;

