import express from 'express';
import { createShortUrl, createCustomShortUrl, getMyShortUrls, getMyShortUrlAnalytics, recordLocationForClick, getSingleShortUrlAnalytics, updateShortUrl, deleteShortUrl, transferShortUrl, getArchivedShortUrls, getTags, getUrlsByTag } from '../controller/shortUrl.controller.js';
import { generateSuggestion } from '../controller/ai.controller.js';
import { AppError } from '../utils/httpError.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { createRateLimiter } from '../middleware/rateLimit.middleware.js';

const router = express.Router();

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

const validateCreateShortUrl = (req, res, next) => {
	const { url } = req.body || {};

	if (!url || typeof url !== 'string') {
		return next(new AppError('A valid URL is required.', 400));
	}

	next();
};

const validateCreateCustomShortUrl = (req, res, next) => {
	const { url, slug, customAlias } = req.body || {};
	const alias = slug || customAlias;

	if (!url || typeof url !== 'string') {
		return next(new AppError('A valid URL is required.', 400));
	}

	if (!alias || typeof alias !== 'string') {
		return next(new AppError('A valid custom alias is required.', 400));
	}

	next();
};


router.post("/", validateCreateShortUrl, createShortUrl);
router.post("/custom", validateCreateCustomShortUrl, authMiddleware, createCustomShortUrl);
router.post("/suggest", authMiddleware, aiSuggestLimiter, generateSuggestion);
router.post("/track-location", trackLocationLimiter, recordLocationForClick);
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