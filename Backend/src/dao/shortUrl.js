import urlSchema from '../models/shorturl.model.js';
import { AppError } from '../utils/httpError.js';
import geoip from 'geoip-lite';
import { UAParser } from 'ua-parser-js';
import { randomUUID } from 'node:crypto';

const VISITOR_COOKIE = 'hoopit_visitor_id';

const normalizeIp = (value) => {
    if (!value) return '';
    return String(value).replace(/^::ffff:/, '').trim();
};

const getClientIp = (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded && typeof forwarded === 'string') {
        return normalizeIp(forwarded.split(',')[0]);
    }

    return normalizeIp(req.ip || req.socket?.remoteAddress || req.connection?.remoteAddress);
};

const getVisitorId = (req, res) => {
    const existing = req.cookies?.[VISITOR_COOKIE];
    if (existing) return existing;

    const isProduction = process.env.NODE_ENV === 'production';
    const visitorId = randomUUID();
    res.cookie(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 1000 * 60 * 60 * 24 * 365,
    });

    return visitorId;
};

const getReferrer = (req) => {
    const referrer = req.get('referer') || req.get('referrer') || '';
    if (!referrer) return 'Direct';

    try {
        return new URL(referrer).hostname || referrer;
    } catch {
        return referrer;
    }
};

const parseCoordinate = (value) => {
    const coordinate = Number(value);
    return Number.isFinite(coordinate) ? coordinate : null;
};

const isLocalOrPrivateIp = (ip) => {
    if (!ip) return true;
    const clean = String(ip).replace(/^::ffff:/, '').trim();
    if (clean === '127.0.0.1' || clean === '::1' || clean === 'localhost' || clean === '') return true;
    
    // Check for private / local IP ranges
    if (clean.startsWith('10.')) return true;
    if (clean.startsWith('192.168.')) return true;
    if (clean.startsWith('172.')) {
        const parts = clean.split('.');
        const second = Number(parts[1]);
        if (second >= 16 && second <= 31) return true;
    }
    return false;
};

const getLocation = (req, ip) => {
    const country = req.headers['x-vercel-ip-country'] || req.headers['cf-ipcountry'] || '';
    const region = req.headers['x-vercel-ip-country-region'] || '';
    const city = req.headers['x-vercel-ip-city'] || '';
    const latitude = parseCoordinate(req.headers['x-vercel-ip-latitude'] || req.headers['cf-iplatitude']);
    const longitude = parseCoordinate(req.headers['x-vercel-ip-longitude'] || req.headers['cf-iplongitude']);

    if (country || region || city) {
        return {
            country: country || 'Unknown',
            region: region || 'Unknown',
            city: city || 'Unknown',
            latitude,
            longitude,
        };
    }

    if (ip && !isLocalOrPrivateIp(ip)) {
        const lookup = geoip.lookup(ip);
        const [lookupLatitude, lookupLongitude] = Array.isArray(lookup?.ll) ? lookup.ll : [null, null];

        return {
            country: lookup?.country || 'Unknown',
            region: lookup?.region || 'Unknown',
            city: lookup?.city || 'Unknown',
            latitude: typeof lookupLatitude === 'number' ? lookupLatitude : null,
            longitude: typeof lookupLongitude === 'number' ? lookupLongitude : null,
        };
    }

    return {
        country: 'Unknown',
        region: 'Unknown',
        city: 'Unknown',
        latitude: null,
        longitude: null,
    };
};

const getDeviceInfo = (req) => {
    const parser = new UAParser(req.get('user-agent') || '');
    const result = parser.getResult();

    const deviceType = result.device?.type || 'desktop';
    const deviceLabel = deviceType === 'desktop'
        ? 'Desktop'
        : deviceType.charAt(0).toUpperCase() + deviceType.slice(1);

    const browserName = result.browser?.name || 'Unknown browser';

    return {
        device: deviceLabel,
        browser: browserName,
    };
};


export const saveShortUrl = async (opts = {}) => {
    const { originalUrl, shortUrl, userId, alias, tags, comments, title, description, folder, qrCodeUrl, isDraft } = opts;
    const newUrl = new urlSchema({
        originalUrl,
        shortUrl,
        alias: alias || '',
        tags: Array.isArray(tags) ? tags : [],
        comments: comments || '',
        title: title || '',
        description: description || '',
        folder: folder || '',
        qrCodeUrl: qrCodeUrl || '',
        isDraft: !!isDraft,
        ...(userId ? { user: userId } : {}),
    });

    return newUrl.save();
};



export const recordShortUrlClick = async (shortUrl, req, res) => {
    const urlEntry = await urlSchema.findOne({ shortUrl }).select('_id originalUrl');
    if (!urlEntry) {
        return null;
    }

    const visitorId = getVisitorId(req, res);
    const ip = getClientIp(req);
    const referrer = getReferrer(req);
    const location = getLocation(req, ip);
    const deviceInfo = getDeviceInfo(req);
    const now = new Date();

    await urlSchema.updateOne(
        { _id: urlEntry._id, uniqueVisitors: { $ne: visitorId } },
        {
            $addToSet: { uniqueVisitors: visitorId },
            $inc: { uniqueClicks: 1 },
        }
    );

    await urlSchema.updateOne(
        { _id: urlEntry._id },
        {
            $inc: { clicks: 1 },
            $push: {
                clickEvents: {
                    $each: [
                        {
                            clickedAt: now,
                            visitorId,
                            ip,
                            country: location.country,
                            region: location.region,
                            city: location.city,
                            latitude: location.latitude,
                            longitude: location.longitude,
                            referrer,
                            device: deviceInfo.device,
                            browser: deviceInfo.browser,
                        },
                    ],
                    $slice: -5000,
                },
            },
            $set: { lastClickedAt: now },
        }
    );

    return urlEntry.originalUrl;
};

export const getCustomShortUrl = async (shortUrl) => urlSchema.findOne({ shortUrl });

export const getUserShortUrlByAlias = async (userId, shortUrl) =>
    urlSchema.findOne({ user: userId, shortUrl, isDraft: { $ne: true }, archived: { $ne: true } });

export const getShortUrlsByUserId = async (userId) =>
    urlSchema
        .find({ user: userId, isDraft: { $ne: true }, archived: { $ne: true } })
        .sort({ createdAt: -1 });

export const getDraftShortUrlsByUserId = async (userId) =>
    urlSchema
        .find({ user: userId, isDraft: true })
        .sort({ createdAt: -1 });

export const getArchivedShortUrlsByUserId = async (userId) =>
    urlSchema
        .find({ user: userId, archived: true, isDraft: { $ne: true } })
        .sort({ createdAt: -1 });

export const getTagsForUser = async (userId) => {
    const rows = await urlSchema.aggregate([
        { $match: { user: userId, isDraft: { $ne: true }, archived: { $ne: true } } },
        { $unwind: { path: '$tags', preserveNullAndEmptyArrays: false } },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
    ]);

    return rows.map((r) => ({ tag: r._id, count: r.count }));
};

export const getUrlsByTagForUser = async (userId, tag) =>
    urlSchema
        .find({ user: userId, tags: tag, isDraft: { $ne: true }, archived: { $ne: true } })
        .sort({ createdAt: -1 });

export const updateShortUrlById = async (id, userId, updates = {}) => {
    const query = { _id: id };
    if (userId) query.user = userId;

    const allowed = ['originalUrl', 'alias', 'title', 'description', 'folder', 'tags', 'comments', 'qrCodeUrl', 'archived', 'isDraft'];
    const set = {};
    allowed.forEach((k) => {
        if (Object.prototype.hasOwnProperty.call(updates, k)) set[k] = updates[k];
    });

    if (Object.keys(set).length === 0) {
        throw new AppError('No valid fields to update', 400);
    }

    const updated = await urlSchema.findOneAndUpdate(query, { $set: set }, { returnDocument: 'after' });
    if (!updated) throw new AppError('URL not found or not owned by user', 404);
    return updated;
};

export const deleteShortUrlById = async (id, userId) => {
    const query = { _id: id };
    if (userId) query.user = userId;

    const removed = await urlSchema.findOneAndDelete(query);
    if (!removed) throw new AppError('URL not found or not owned by user', 404);
    return removed;
};

export const transferShortUrlToUserId = async (id, userId, targetUserId) => {
    const updated = await urlSchema.findOneAndUpdate(
        { _id: id, user: userId },
        { $set: { user: targetUserId } },
        { returnDocument: 'after' }
    );
    if (!updated) throw new AppError('URL not found or not owned by user', 404);
    return updated;
};