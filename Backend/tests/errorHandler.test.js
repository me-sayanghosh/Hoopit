import test from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../src/utils/httpError.js';

const createMockRes = () => {
    const res = {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
    return res;
};

test('errorHandler normalizes CastError, ValidationError, and duplicate key 11000', () => {
    const castRes = createMockRes();
    errorHandler({ name: 'CastError', path: '_id', value: 'bad-id' }, {}, castRes, () => {});
    assert.equal(castRes.statusCode, 400);
    assert.match(castRes.body.message, /Invalid _id/);

    const valRes = createMockRes();
    errorHandler({ name: 'ValidationError', errors: { email: { message: 'Invalid email' } } }, {}, valRes, () => {});
    assert.equal(valRes.statusCode, 400);
    assert.equal(valRes.body.message, 'Invalid email');

    const dupRes = createMockRes();
    errorHandler({ code: 11000, keyValue: { email: 'a@b.com' } }, {}, dupRes, () => {});
    assert.equal(dupRes.statusCode, 409);
    assert.match(dupRes.body.message, /Duplicate email/);
});

test('errorHandler hides unexpected 5xx error details in production', () => {
    const prevEnv = process.env.NODE_ENV;
    const origError = console.error;
    console.error = () => {};
    try {
        process.env.NODE_ENV = 'production';
        const res = createMockRes();
        errorHandler(new Error('sensitive db connection string'), {}, res, () => {});
        assert.equal(res.statusCode, 500);
        assert.equal(res.body.message, 'Internal Server Error');
    } finally {
        console.error = origError;
        if (prevEnv === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = prevEnv;
    }
});
