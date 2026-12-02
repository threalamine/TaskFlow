const FORBIDDEN_KEYS = ['__proto__', 'constructor', 'prototype'];

const sanitize = (value) => {
    if (Array.isArray(value)) {
        return value.map(sanitize);
    }

    if (value !== null && typeof value === 'object') {
        const clean = {};

        for (const [key, nested] of Object.entries(value)) {
            if (
                key.startsWith('$') ||
                key.includes('.') ||
                FORBIDDEN_KEYS.includes(key)
            ) {
                continue;
            }

            clean[key] = sanitize(nested);
        }

        return clean;
    }

    return value;
};

const sanitizeRequest = (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        req.body = sanitize(req.body);
    }

    next();
};

module.exports = { sanitizeRequest };