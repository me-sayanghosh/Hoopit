import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { createUser, findUserByEmail, updateUser, deleteUser } from '../dao/user.dao.js';
import { signToken } from '../utils/helper.js';
import { AppError } from '../utils/httpError.js';
import User, { EMAIL_REGEX, PASSWORD_REGEX } from '../models/user.model.js';
import { isEmailConfigured, sendPasswordResetCode } from '../utils/email.js';

const RESET_CODE_TTL_MINUTES = 10;

const hashResetCode = (code) => crypto.createHash('sha256').update(code).digest('hex');

const createResetCode = () => crypto.randomInt(100000, 1000000).toString();

const assertStrongPassword = (password) => {
    if (typeof password !== 'string' || !PASSWORD_REGEX.test(password)) {
        throw new AppError(
            'Password must be at least 8 characters and include uppercase, lowercase, number and special character',
            400
        );
    }
};

const assertEmail = (email) => {
    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(normalized)) {
        throw new AppError('Please enter a valid email address', 400);
    }
    return normalized;
};

const assertName = (name) => {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (!trimmed) {
        throw new AppError('Name is required', 400);
    }
    return trimmed;
};

const assertCode = (code) => {
    if (typeof code !== 'string' || !/^\d{6}$/.test(code.trim())) {
        throw new AppError('Enter a valid 6 digit verification code', 400);
    }
    return code.trim();
};

export const registerUser = async (name, email, password) => {
    const cleanName = assertName(name);
    const normalizedEmail = assertEmail(email);
    assertStrongPassword(password);

    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
        throw new AppError('User already exists', 409);
    }

    const newUser = await createUser(cleanName, normalizedEmail, password);
    return { token: signToken({ id: newUser._id }), user: newUser };
};

export const loginUser = async (email, password) => {
    const normalizedEmail = assertEmail(email);
    if (typeof password !== 'string' || !password) {
        throw new AppError('Invalid email or password', 401);
    }

    const user = await findUserByEmail(normalizedEmail);
    if (!user || !user.password) {
        throw new AppError('Invalid email or password', 401);
    }

    const { valid, needsRehash } = user.comparePassword(password);
    if (!valid) {
        throw new AppError('Invalid email or password', 401);
    }

    if (needsRehash) {
        user.password = password;
        await user.save();
    }

    return { token: signToken({ id: user._id }), user };
};

export const googleLoginUser = async (credential) => {
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    if (!googleClientId) {
        throw new AppError('GOOGLE_CLIENT_ID is not set in environment', 500);
    }

    if (!credential) {
        throw new AppError('Google credential is required', 400);
    }

    const googleClient = new OAuth2Client(googleClientId);
    const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: googleClientId,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload?.sub) {
        throw new AppError('Google account did not provide the required profile information', 400);
    }

    if (payload.email_verified !== true) {
        throw new AppError('Please verify your Google email before signing in', 401);
    }

    const email = payload.email.toLowerCase();
    const googleProfile = {
        googleId: payload.sub,
        name: payload.name || email.split('@')[0],
        email,
        avatar: payload.picture,
        authProvider: 'google',
    };

    let user = await User.findOne({
        $or: [{ googleId: googleProfile.googleId }, { email: googleProfile.email }],
    });

    if (!user) {
        user = await User.create(googleProfile);
    } else {
        if (user.googleId && user.googleId !== googleProfile.googleId) {
            throw new AppError('Email is already linked to a different Google account', 409);
        }
        if (user.authProvider === 'local' && !user.googleId) {
            throw new AppError('An account with this email already exists. Please sign in with your password.', 409);
        }

        user.name = user.name || googleProfile.name;
        if (googleProfile.avatar) user.avatar = googleProfile.avatar;
        await user.save();
    }

    return { token: signToken({ id: user._id }), user };
};

export const updateUserProfile = async (userId, name) => {
    const cleanName = assertName(name);
    return updateUser(userId, { name: cleanName });
};

export const deleteUserAccount = async (userId) => deleteUser(userId);

export const requestPasswordReset = async (email) => {
    const normalizedEmail = assertEmail(email);
    const user = await findUserByEmail(normalizedEmail);
    if (!user) return { sent: isEmailConfigured() };

    const code = createResetCode();
    user.passwordResetCodeHash = hashResetCode(code);
    user.passwordResetCodeExpires = new Date(Date.now() + RESET_CODE_TTL_MINUTES * 60 * 1000);
    user.passwordResetVerified = false;
    await user.save();

    const sent = await sendPasswordResetCode(user.email, code);
    return { sent };
};

export const verifyPasswordResetCode = async (email, code) => {
    const normalizedEmail = assertEmail(email);
    const cleanCode = assertCode(code);
    const user = await findUserByEmail(normalizedEmail);

    if (
        !user ||
        !user.passwordResetCodeHash ||
        !user.passwordResetCodeExpires ||
        user.passwordResetCodeExpires.getTime() < Date.now() ||
        user.passwordResetCodeHash !== hashResetCode(cleanCode)
    ) {
        throw new AppError('Invalid or expired verification code', 400);
    }

    user.passwordResetVerified = true;
    await user.save();
};

export const resetPassword = async (email, code, password) => {
    const normalizedEmail = assertEmail(email);
    const cleanCode = assertCode(code);
    assertStrongPassword(password);

    const user = await findUserByEmail(normalizedEmail);
    if (!user || !user.passwordResetVerified || !user.passwordResetCodeHash || !user.passwordResetCodeExpires) {
        throw new AppError('Please verify your reset code before setting a new password', 400);
    }

    if (
        user.passwordResetCodeExpires.getTime() < Date.now() ||
        user.passwordResetCodeHash !== hashResetCode(cleanCode)
    ) {
        throw new AppError('Invalid or expired verification code', 400);
    }

    user.password = password;
    user.passwordResetCodeHash = undefined;
    user.passwordResetCodeExpires = undefined;
    user.passwordResetVerified = false;
    await user.save();
};
