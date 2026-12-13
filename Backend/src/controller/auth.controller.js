import { asyncHandler, AppError } from '../utils/httpError.js';
import { cookieOptions } from '../config/config.js';
import {
    registerUser as registerUserService,
    loginUser as loginUserService,
    googleLoginUser as googleLoginUserService,
    updateUserProfile as updateUserProfileService,
    deleteUserAccount as deleteUserAccountService,
    requestPasswordReset as requestPasswordResetService,
    verifyPasswordResetCode as verifyPasswordResetCodeService,
    resetPassword as resetPasswordService,
} from '../services/auth.service.js';

const serializeUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? user.avater,
});

export const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body || {};
    const { token, user } = await registerUserService(name, email, password);

    res.cookie('token', token, cookieOptions);
    res.status(201).json({ message: 'User registered successfully', token, user: serializeUser(user) });
});

export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    const { token, user } = await loginUserService(email, password);

    res.cookie('token', token, cookieOptions);
    res.status(200).json({ message: 'User logged in successfully', token, user: serializeUser(user) });
});

export const googleLoginUser = asyncHandler(async (req, res) => {
    const { credential } = req.body || {};
    const { token, user } = await googleLoginUserService(credential);

    res.cookie('token', token, cookieOptions);
    res.status(200).json({ message: 'Google login successful', token, user: serializeUser(user) });
});

export const logoutUser = asyncHandler(async (req, res) => {
    res.clearCookie('token', cookieOptions);
    res.status(200).json({ message: 'User logged out successfully' });
});

export const requestPasswordReset = asyncHandler(async (req, res) => {
    const { email } = req.body || {};
    const result = await requestPasswordResetService(email);

    if (!result?.sent) {
        throw new AppError('Email service is not configured on the server.', 503);
    }

    res.status(200).json({ message: 'If an account exists for this email, a reset code has been sent.' });
});

export const verifyPasswordResetCode = asyncHandler(async (req, res) => {
    const { email, code } = req.body || {};
    await verifyPasswordResetCodeService(email, code);

    res.status(200).json({ message: 'Verification code confirmed.' });
});

export const resetPassword = asyncHandler(async (req, res) => {
    const { email, code, password } = req.body || {};
    await resetPasswordService(email, code, password);

    res.status(200).json({ message: 'Password reset successfully.' });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
    res.status(200).json({ user: serializeUser(req.user) });
});

export const updateProfile = asyncHandler(async (req, res) => {
    const { name } = req.body || {};
    const updated = await updateUserProfileService(req.user._id, name);

    res.status(200).json({
        message: 'Profile updated successfully',
        user: serializeUser(updated),
    });
});

export const deleteAccount = asyncHandler(async (req, res) => {
    await deleteUserAccountService(req.user._id);
    res.clearCookie('token', cookieOptions);
    res.status(200).json({ message: 'Profile deleted successfully' });
});
