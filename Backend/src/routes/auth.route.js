import express from 'express';
import {
    registerUser,
    loginUser,
    googleLoginUser,
    logoutUser,
    getCurrentUser,
    updateProfile,
    deleteAccount,
    requestPasswordReset,
    verifyPasswordResetCode,
    resetPassword,
} from '../controller/auth.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { createRateLimiter } from '../middleware/rateLimit.middleware.js';

const router = express.Router();

const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: 'Too many authentication attempts. Please try again later.',
});

const resetLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many password reset attempts. Please try again later.',
});

router.post('/register', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.post('/google', authLimiter, googleLoginUser);
router.post('/logout', logoutUser);
router.post('/forgot-password', resetLimiter, requestPasswordReset);
router.post('/verify-reset-code', resetLimiter, verifyPasswordResetCode);
router.post('/reset-password', resetLimiter, resetPassword);
router.get('/me', authMiddleware, getCurrentUser);
router.put('/me', authMiddleware, updateProfile);
router.delete('/me', authMiddleware, deleteAccount);

export default router;
