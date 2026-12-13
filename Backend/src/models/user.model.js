import mongoose from 'mongoose';
import crypto from 'node:crypto';

export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const SCRYPT_PREFIX = 'scrypt$';
const SCRYPT_KEYLEN = 64;

export const isPasswordHashed = (value) =>
    typeof value === 'string' && value.startsWith(SCRYPT_PREFIX) && value.split('$').length === 3;

export const hashPassword = (plaintext) => {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(plaintext, salt, SCRYPT_KEYLEN).toString('hex');
    return `${SCRYPT_PREFIX}${salt}$${derived}`;
};

export const verifyPasswordHash = (candidate, stored) => {
    if (typeof candidate !== 'string' || !candidate || typeof stored !== 'string' || !stored) {
        return { valid: false, needsRehash: false };
    }

    if (isPasswordHashed(stored)) {
        const [, salt, expectedHex] = stored.split('$');
        const expected = Buffer.from(expectedHex, 'hex');
        const derived = crypto.scryptSync(candidate, salt, SCRYPT_KEYLEN);
        if (expected.length !== derived.length) {
            return { valid: false, needsRehash: false };
        }
        return { valid: crypto.timingSafeEqual(expected, derived), needsRehash: false };
    }

    // Legacy plaintext password support: verify safely and signal caller to upgrade hash.
    const candidateBuf = Buffer.from(candidate);
    const storedBuf = Buffer.from(stored);
    if (candidateBuf.length !== storedBuf.length) {
        return { valid: false, needsRehash: false };
    }
    const valid = crypto.timingSafeEqual(candidateBuf, storedBuf);
    return { valid, needsRehash: valid };
};

function getGravatarUrl(email) {
    const hash = crypto.createHash('md5').update(String(email || '').trim().toLowerCase()).digest('hex');
    return `https://www.gravatar.com/avatar/${hash}?d=identicon`;
}

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [EMAIL_REGEX, 'Invalid email address'],
    },
    password: {
        type: String,
        required: function () {
            return this.authProvider === 'local';
        },
        validate: {
            validator: (value) => {
                if (!value) return true;
                if (isPasswordHashed(value)) return true;
                return PASSWORD_REGEX.test(value);
            },
            message:
                'Password must be at least 8 characters and include uppercase, lowercase, number and special character',
        },
    },
    googleId: {
        type: String,
        required: false,
        unique: true,
        sparse: true,
    },
    authProvider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local',
    },
    avatar: {
        type: String,
        required: false,
        default: function () {
            return getGravatarUrl(this.email);
        },
    },
    passwordResetCodeHash: {
        type: String,
        required: false,
    },
    passwordResetCodeExpires: {
        type: Date,
        required: false,
    },
    passwordResetVerified: {
        type: Boolean,
        default: false,
    },
});

userSchema.pre('save', function () {
    if (this.isModified('password') && this.password && !isPasswordHashed(this.password)) {
        this.password = hashPassword(this.password);
    }
});

userSchema.methods.comparePassword = function (candidate) {
    return verifyPasswordHash(candidate, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
