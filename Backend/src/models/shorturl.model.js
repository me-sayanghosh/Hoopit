import mongoose from 'mongoose';

const clickEventSchema = new mongoose.Schema(
    {
        clickedAt: {
            type: Date,
            default: Date.now,
        },
        visitorId: String,
        ip: String,
        country: String,
        region: String,
        city: String,
        referrer: String,
        latitude: Number,
        longitude: Number,
        device: String,
        browser: String,
    },
    { _id: false }
);

const shortUrlSchema = new mongoose.Schema({
    originalUrl: {
        type: String,
        required: true,
    },
    shortUrl: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    clicks: {
        type: Number,
        default: 0,
    },
    uniqueClicks: {
        type: Number,
        default: 0,
    },
    uniqueVisitors: {
        type: [String],
        default: [],
    },
    lastClickedAt: {
        type: Date,
        default: null,
    },
    clickEvents: {
        type: [clickEventSchema],
        default: [],
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    alias: {
        type: String,
        default: '',
    },
    tags: {
        type: [String],
        default: [],
    },
    comments: {
        type: String,
        default: '',
    },
    title: {
        type: String,
        default: '',
    },
    description: {
        type: String,
        default: '',
    },
    folder: {
        type: String,
        default: '',
    },
    qrCodeUrl: {
        type: String,
        default: '',
    },
    archived: {
        type: Boolean,
        default: false,
    },
    isDraft: {
        type: Boolean,
        default: false,
    },
});

shortUrlSchema.index({ user: 1, archived: 1, isDraft: 1, createdAt: -1 });

const urlSchema = mongoose.model('shortUrl', shortUrlSchema);
export default urlSchema;
