import { resolveUserFromRequest } from '../utils/attachUser.js';
import { AppError } from '../utils/httpError.js';

export const authMiddleware = async (req, res, next) => {
    if (req.user) return next();

    if (req.authResolved) {
        return next(req.authError || new AppError('Unauthorized: Invalid token', 401));
    }

    try {
        const { user, authError } = await resolveUserFromRequest(req);
        if (!user) {
            return next(authError || new AppError('Unauthorized: Invalid token', 401));
        }
        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};
