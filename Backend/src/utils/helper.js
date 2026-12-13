import { nanoid } from 'nanoid';
import jwt from 'jsonwebtoken';
import { AppError } from './httpError.js';

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new AppError('JWT_SECRET is not set in environment', 500);
    }
    return secret;
};

export const generateNanoid = (length = 7) => nanoid(length);

export const signToken = (payload) => jwt.sign(payload, getJwtSecret(), { expiresIn: '30d' });

export const verifyToken = (token) => jwt.verify(token, getJwtSecret());
