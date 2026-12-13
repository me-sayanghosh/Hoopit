import { AppError } from '../utils/httpError.js';

export const createRateLimiter = ({
    windowMs = 60_000,
    max = 30,
    message = 'Too many requests, please try again later.',
    keyGenerator = (req) => String(req.user?._id || req.ip || 'anonymous'),
} = {}) => {
    const hits = new Map();

    const cleanupTimer = setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of hits.entries()) {
            if (entry.resetAt <= now) {
                hits.delete(key);
            }
        }
    }, Math.max(windowMs, 60_000));
    cleanupTimer.unref?.();

    return (req, res, next) => {
        const now = Date.now();
        const key = keyGenerator(req);
        const existing = hits.get(key);

        if (!existing || existing.resetAt <= now) {
            hits.set(key, { count: 1, resetAt: now + windowMs });
            return next();
        }

        if (existing.count >= max) {
            const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
            res.setHeader('Retry-After', String(retryAfterSec));
            return next(new AppError(message, 429));
        }

        existing.count += 1;
        return next();
    };
};
