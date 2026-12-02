const rateLimit = require('express-rate-limit');

const baseOptions = {
    standardHeaders: 'draft-7',
    legacyHeaders: false,
};

const tooMany = (message) => ({ success: false, message });

const perUserKey = (req) => String(req.user._id);

const apiLimiter = rateLimit({
    ...baseOptions,
    windowMs: 15 * 60 * 1000,
    limit: 1000,
    message: tooMany('Too many requests. Please slow down and try again soon.'),
});

const loginLimiter = rateLimit({
    ...baseOptions,
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: tooMany(
        'Too many failed login attempts. Please try again in 15 minutes.'
    ),
});

const registerLimiter = rateLimit({
    ...baseOptions,
    windowMs: 60 * 60 * 1000,
    limit: 10,
    message: tooMany(
        'Too many accounts created from this network. Please try again later.'
    ),
});

const memberLimiter = rateLimit({
    ...baseOptions,
    windowMs: 60 * 60 * 1000,
    limit: 30,
    keyGenerator: perUserKey,
    message: tooMany('Too many invitations. Please try again later.'),
});

const uploadLimiter = rateLimit({
    ...baseOptions,
    windowMs: 60 * 60 * 1000,
    limit: 40,
    keyGenerator: perUserKey,
    message: tooMany('Too many uploads. Please try again later.'),
});

module.exports = {
    apiLimiter,
    loginLimiter,
    registerLimiter,
    memberLimiter,
    uploadLimiter,
};