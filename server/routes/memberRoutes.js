const express = require('express');
const { addMember, removeMember } = require('../controllers/memberController');

const router = express.Router({ mergeParams: true });

router.post('/', addMember);
router.delete('/:userId', removeMember);

module.exports = router;