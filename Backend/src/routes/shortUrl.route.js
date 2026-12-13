import express from 'express';
import {
    createShortUrl,
    createCustomShortUrl,
    getMyShortUrls,
    getMyShortUrlAnalytics,
    recordLocationForClick,
    getSingleShortUrlAnalytics,
    updateShortUrl,
    deleteShortUrl,
    transferShortUrl,
    getArchivedShortUrls,
    getTags,
    getUrlsByTag,
} from '../controller/shortUrl.controller.js';
import { generateSuggestion } from '../controller/ai.controller.js';
import { AppError } from '../utils/httpError.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { createRateLimiter } from '../middleware/rateLimit.middleware.js';

const router = express.Router();

const SLUG_REGEX = /^[a-zA-Z0-9_-]{3,40}$/;
const RESERVED_SLUGS = new Set(['api', 'health', 'auth', 'folders', 'create', 'assets', 'favicon', 'manifest', 'sw']);

export const isValidHttpUrl = (value) => {
    if (typeof value !== 'string') return false;
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > 2048) return false;
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
};

export const assertValidSlug = (alias) => {
    if (typeof alias !== 'string' || !SLUG_REGEX.test(alias.trim())) {
        throw new AppError('Alias must be 3-40 characters using letters, numbers, hyphens, or underscores.', 400);
    }
    if (RESERVED_SLUGS.has(alias.trim().toLowerCase())) {
        throw new AppError('This alias is reserved and cannot be used.', 400);
    }
};

const validateCreateShortUrl = (req, res, next) => {
    const { url, slug, customAlias } = req.body || {};
    if (!isValidHttpUrl(url)) {
        return next(new AppError('A valid http:// or https:// URL is required.', 400));
    }

    const alias = slug || customAlias;
    if (alias !== undefined && alias !== null && String(alias).trim() !== '') {
        try {
            assertValidSlug(String(alias));
        } catch (error) {
            return next(error);
        }
    }

    req.body.url = url.trim();
    next();
};

const validateCreateCustomShortUrl = (req, res, next) => {
    const { url, slug, customAlias } = req.body || {};
    const alias = slug || customAlias;

    if (!isValidHttpUrl(url)) {
        return next(new AppError('A valid http:// or https:// URL is required.', 400));
    }

    try {
        assertValidSlug(alias);
    } catch (error) {
        return next(error);
    }

    req.body.url = url.trim();
    next();
};

const aiSuggestLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 10,
    message: 'AI rate limit exceeded. Please wait a few seconds and try again.',
});

const trackLocationLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 30,
    message: 'Too many location updates. Please try again later.',
});

router.post('/', validateCreateShortUrl, createShortUrl);
router.post('/custom', validateCreateCustomShortUrl, authMiddleware, createCustomShortUrl);
router.post('/suggest', authMiddleware, aiSuggestLimiter, generateSuggestion);
router.post('/track-location', trackLocationLimiter, recordLocationForClick);
router.get('/mine', authMiddleware, getMyShortUrls);
router.get('/analytics', authMiddleware, getMyShortUrlAnalytics);
router.get('/analytics/:shortUrl', authMiddleware, getSingleShortUrlAnalytics);
router.patch('/:id', authMiddleware, updateShortUrl);
router.delete('/:id', authMiddleware, deleteShortUrl);
router.post('/:id/transfer', authMiddleware, transferShortUrl);
router.get('/archived', authMiddleware, getArchivedShortUrls);
router.get('/tags', authMiddleware, getTags);
router.get('/tags/:tag', authMiddleware, getUrlsByTag);

export default router;
