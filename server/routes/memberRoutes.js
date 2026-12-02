const express = require('express');
const { addMember, removeMember } = require('../controllers/memberController');
const { memberLimiter } = require('../middleware/rateLimiters');

const router = express.Router({ mergeParams: true });

router.post('/', memberLimiter, addMember);
router.delete('/:userId', removeMember);

module.exports = router;