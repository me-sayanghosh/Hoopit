export class AppError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.status = statusCode >= 500 ? 'error' : 'fail';
        this.isOperational = true;

        Error.captureStackTrace?.(this, this.constructor);
    }
}

export const asyncHandler = (handler) => {
    return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
};

export const notFoundHandler = (req, res, next) => {
    next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

const normalizeError = (err) => {
    if (err instanceof AppError) return err;

    if (err?.name === 'CastError') {
        return new AppError(`Invalid ${err.path || 'identifier'}: ${err.value}`, 400);
    }

    if (err?.name === 'ValidationError') {
        const messages = Object.values(err.errors || {}).map((e) => e.message).filter(Boolean);
        return new AppError(messages.join('; ') || 'Validation failed', 400);
    }

    if (err?.code === 11000) {
        const fields = Object.keys(err.keyValue || err.keyPattern || {});
        const label = fields.length ? fields.join(', ') : 'value';
        return new AppError(`Duplicate ${label} already exists`, 409);
    }

    return err;
};

export const errorHandler = (err, req, res, next) => {
    const normalized = normalizeError(err);
    const statusCode = normalized?.statusCode || 500;
    const status = normalized?.status || (statusCode >= 500 ? 'error' : 'fail');

    if (statusCode >= 500) {
        console.error('[errorHandler]', normalized);
    }

    const isProd = process.env.NODE_ENV === 'production';
    const message =
        statusCode >= 500 && isProd && !normalized?.isOperational
            ? 'Internal Server Error'
            : normalized?.message || 'Internal Server Error';

    res.status(statusCode).json({
        status,
        message,
    });
};
