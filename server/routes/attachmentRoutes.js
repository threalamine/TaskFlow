const express = require('express');
const {
    loadContext,
    ensureConfigured,
    getAttachments,
    createAttachment,
    deleteAttachment,
} = require('../controllers/attachmentController');
const { upload } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiters');

const router = express.Router({ mergeParams: true });

router.use(loadContext);

router.get('/', getAttachments);
router.post(
    '/',
    uploadLimiter,
    ensureConfigured,
    upload.single('file'),
    createAttachment
);
router.delete('/:id', deleteAttachment);

module.exports = router;