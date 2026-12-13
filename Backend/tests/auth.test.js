import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, isPasswordHashed, verifyPasswordHash } from '../src/models/user.model.js';
import { extractToken, resolveUserFromRequest } from '../src/utils/attachUser.js';
import { signToken } from '../src/utils/helper.js';
import { authMiddleware } from '../src/middleware/auth.middleware.js';
import { AppError } from '../src/utils/httpError.js';

test('password hashing creates scrypt hash and verifies correctly', () => {
    const hashed = hashPassword('StrongPass!1');
    assert.equal(isPasswordHashed(hashed), true);
    assert.deepEqual(verifyPasswordHash('StrongPass!1', hashed), { valid: true, needsRehash: false });
    assert.deepEqual(verifyPasswordHash('WrongPass!1', hashed), { valid: false, needsRehash: false });
});

test('verifyPasswordHash rejects empty or undefined credentials (OAuth bypass prevention)', () => {
    assert.deepEqual(verifyPasswordHash(undefined, undefined), { valid: false, needsRehash: false });
    assert.deepEqual(verifyPasswordHash('', ''), { valid: false, needsRehash: false });
    assert.deepEqual(verifyPasswordHash('anything', undefined), { valid: false, needsRehash: false });
});

test('verifyPasswordHash supports legacy plaintext passwords and signals rehash', () => {
    assert.deepEqual(verifyPasswordHash('LegacyPass1!', 'LegacyPass1!'), { valid: true, needsRehash: true });
    assert.deepEqual(verifyPasswordHash('WrongPass1!', 'LegacyPass1!'), { valid: false, needsRehash: false });
});

test('extractToken prefers cookie over Bearer header and trims cleanly', () => {
    assert.equal(
        extractToken({ cookies: { token: 'cookie-jwt' }, headers: { authorization: 'Bearer header-jwt' } }),
        'cookie-jwt'
    );
    assert.equal(
        extractToken({ cookies: {}, headers: { authorization: 'Bearer  header-jwt ' } }),
        'header-jwt'
    );
    assert.equal(extractToken({ cookies: {}, headers: { authorization: 'Bearer   ' } }), null);
});

test('authMiddleware reuses req.user without re-querying and surfaces authResolved errors', async () => {
    const reqWithUser = { user: { _id: 'u1' } };
    let nextArg = 'uncalled';
    await authMiddleware(reqWithUser, {}, (err) => {
        nextArg = err;
    });
    assert.equal(nextArg, undefined);

    const reqFailed = { authResolved: true, user: null, authError: new AppError('Unauthorized: Invalid token', 401) };
    await authMiddleware(reqFailed, {}, (err) => {
        nextArg = err;
    });
    assert.equal(nextArg?.statusCode, 401);
});

test('resolveUserFromRequest falls back to valid Bearer token when cookie token is invalid', async () => {
    const prevSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test-secret-for-unit-test';
    try {
        const validBearer = signToken({ id: 'user-123' });
        const result = await resolveUserFromRequest(
            {
                cookies: { token: 'stale-or-invalid-jwt' },
                headers: { authorization: `Bearer ${validBearer}` },
            },
            async (id) => (id === 'user-123' ? { _id: 'user-123', email: 'test@example.com' } : null)
        );
        assert.equal(result.authError, null);
        assert.equal(result.user?._id, 'user-123');
    } finally {
        if (prevSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = prevSecret;
    }
});
