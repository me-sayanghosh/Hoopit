import { verifyToken } from './helper.js';
import { findUserById } from '../dao/user.dao.js';
import { AppError } from './httpError.js';

const extractBearerToken = (req) => {
    const authHeader = req.headers?.authorization || req.headers?.Authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim() || null;
    }
    return null;
};

export const extractToken = (req) => {
    if (req.cookies?.token) return req.cookies.token;
    return extractBearerToken(req);
};

const isJwtError = (error) =>
    error?.name === 'JsonWebTokenError' ||
    error?.name === 'TokenExpiredError' ||
    error?.name === 'NotBeforeError';

const verifyCandidateToken = async (token, lookupUser = findUserById) => {
    let decoded;
    try {
        decoded = verifyToken(token);
    } catch (error) {
        if (isJwtError(error)) {
            return { user: null, authError: new AppError('Unauthorized: Invalid token', 401) };
        }
        throw error;
    }

    const user = await lookupUser(decoded.id);
    if (!user) {
        return { user: null, authError: new AppError('Unauthorized: User not found', 401) };
    }

    return { user, authError: null };
};

export const resolveUserFromRequest = async (req, lookupUser = findUserById) => {
    const cookieToken = req.cookies?.token || null;
    const bearerToken = extractBearerToken(req);

    if (!cookieToken && !bearerToken) {
        return { user: null, authError: new AppError('Unauthorized: No token provided', 401) };
    }

    if (cookieToken) {
        const cookieResult = await verifyCandidateToken(cookieToken, lookupUser);
        if (cookieResult.user || !bearerToken || bearerToken === cookieToken) {
            return cookieResult;
        }
    }

    return verifyCandidateToken(bearerToken, lookupUser);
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
