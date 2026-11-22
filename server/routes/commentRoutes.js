const express = require('express');
const {
    getComments,
    createComment,
    deleteComment,
} = require('../controllers/commentController');

const router = express.Router({ mergeParams: true });

router.route('/').get(getComments).post(createComment);
router.delete('/:id', deleteComment);

module.exports = router;