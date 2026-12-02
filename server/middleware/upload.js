const multer = require('multer');
const createError = require('../utils/createError');

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_TYPES.includes(file.mimetype)) {
            return cb(
                createError('Only JPG, PNG, WebP and GIF images are allowed', 400)
            );
        }

        cb(null, true);
    },
});

module.exports = { upload };