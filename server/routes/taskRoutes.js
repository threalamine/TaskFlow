const express = require('express');
const {
    createTask,
    getTasks,
    getTask,
    updateTask,
    deleteTask,
} = require('../controllers/taskController');
const commentRoutes = require('./commentRoutes');

const router = express.Router({ mergeParams: true });

router.use('/:taskId/comments', commentRoutes);

router.route('/').get(getTasks).post(createTask);
router.route('/:id').get(getTask).patch(updateTask).delete(deleteTask);

module.exports = router;