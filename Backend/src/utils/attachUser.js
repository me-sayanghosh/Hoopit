import { verifyToken } from './helper.js';
import { findUserById } from '../dao/user.dao.js';
import { AppError } from './httpError.js';

export const extractToken = (req) => {
    if (req.cookies?.token) return req.cookies.token;

    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim() || null;
    }

    return null;
};

const isJwtError = (error) =>
    error?.name === 'JsonWebTokenError' ||
    error?.name === 'TokenExpiredError' ||
    error?.name === 'NotBeforeError';

export const resolveUserFromRequest = async (req) => {
    const token = extractToken(req);
    if (!token) {
        return { user: null, authError: new AppError('Unauthorized: No token provided', 401) };
    }

    let decoded;
    try {
        decoded = verifyToken(token);
    } catch (error) {
        if (isJwtError(error)) {
            return { user: null, authError: new AppError('Unauthorized: Invalid token', 401) };
        }
        throw error;
    }

    const user = await findUserById(decoded.id);
    if (!user) {
        return { user: null, authError: new AppError('Unauthorized: User not found', 401) };
    }

    return { user, authError: null };
};

export const attachUser = async (req, res, next) => {
    try {
        const { user, authError } = await resolveUserFromRequest(req);
        req.authResolved = true;
        req.user = user;
        req.authError = authError;
        next();
    } catch (error) {
        next(error);
    }
};
