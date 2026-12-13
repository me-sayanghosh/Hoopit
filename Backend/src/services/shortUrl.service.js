import { toDataURL } from 'qrcode';
import urlSchema from '../models/shorturl.model.js';
import { generateNanoid } from '../utils/helper.js';
import {
    saveShortUrl,
    getCustomShortUrl,
    getUserShortUrlByAlias,
    getShortUrlsByUserId,
    getDraftShortUrlsByUserId,
    getArchivedShortUrlsByUserId,
    getTagsForUser,
    getUrlsByTagForUser,
    updateShortUrlById,
    deleteShortUrlById,
    transferShortUrlToUserId,
} from '../dao/shortUrl.js';
import { findUserByEmail } from '../dao/user.dao.js';
import { syncLinkFolderMembership } from './folder.service.js';
import { AppError } from '../utils/httpError.js';

const regionNames =
    typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames(['en'], { type: 'region' })
        : null;

export const buildFullShortUrl = (shortCode) => {
    const base = String(process.env.APP_URL || '').trim().replace(/\/+$/, '');
    const code = String(shortCode || '').replace(/^\/+/, '');
    return base ? `${base}/${code}` : code;
};

const normalizeTags = (tags) => {
    if (Array.isArray(tags)) {
        return tags.map((s) => String(s).trim()).filter(Boolean);
    }
    if (typeof tags === 'string' && tags.trim()) {
        return tags.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return [];
};

const getCountryLabel = (value) => {
    if (!value) return 'Unknown';
    const normalized = String(value).trim();
    if (!normalized) return 'Unknown';
    if (/^[A-Z]{2}$/.test(normalized)) {
        return regionNames?.of(normalized) || normalized;
    }
    return normalized;
};

const getDeviceLabel = (value) => {
    const normalized = String(value || '').trim().toLowerCase();
    if (!normalized || normalized === 'desktop') return 'Desktop';
    if (normalized === 'mobile') return 'Mobile';
    if (normalized === 'tablet') return 'Tablet';
    return 'Other';
};

const generateQrDataUrl = async (shortCode) => {
    try {
        return await toDataURL(buildFullShortUrl(shortCode));
    } catch {
        return '';
    }
};

export const createShortUrl = async ({ url, userId = null, slug = null, opts = {} }) => {
    if (!url) {
        throw new AppError('URL is required.', 400);
    }

    const shortUrl = userId && slug ? String(slug).trim() : generateNanoid(7);
    if (!shortUrl) {
        throw new AppError('Short URL not generated', 500);
    }

    if (userId && slug) {
        const exists = await getCustomShortUrl(shortUrl);
        if (exists) {
            throw new AppError('This custom url already exists', 409);
        }
    }

    const payload = userId
        ? {
              originalUrl: url,
              shortUrl,
              userId,
              alias: opts.alias || '',
              tags: normalizeTags(opts.tags),
              comments: opts.comments || '',
              title: opts.title || '',
              description: opts.description || '',
              folder: opts.folder || '',
              isDraft: !!opts.isDraft,
          }
        : {
              originalUrl: url,
              shortUrl,
              tags: normalizeTags(opts.tags),
              comments: opts.comments || '',
              title: opts.title || '',
              description: opts.description || '',
              folder: opts.folder || '',
              isDraft: !!opts.isDraft,
          };

    payload.qrCodeUrl = await generateQrDataUrl(shortUrl);

    const saved = await saveShortUrl(payload);

    if (userId && payload.folder) {
        await syncLinkFolderMembership(userId, saved._id, payload.folder);
    }

    return { shortUrl: saved.shortUrl, qrCodeUrl: saved.qrCodeUrl || '' };
};

export const getUserShortUrls = async (userId) => {
    if (!userId) throw new AppError('User id is required.', 400);
    return getShortUrlsByUserId(userId);
};

export const getUserDraftUrls = async (userId) => {
    if (!userId) throw new AppError('User id is required.', 400);
    return getDraftShortUrlsByUserId(userId);
};

export const getUserArchivedShortUrls = async (userId) => {
    if (!userId) throw new AppError('User id is required.', 400);
    return getArchivedShortUrlsByUserId(userId);
};

export const getUserTags = async (userId) => {
    if (!userId) throw new AppError('User id is required.', 400);
    return getTagsForUser(userId);
};

export const getUserUrlsByTag = async (userId, tag) => {
    if (!userId) throw new AppError('User id is required.', 400);
    if (!tag) throw new AppError('Tag is required', 400);
    return getUrlsByTagForUser(userId, tag);
};

export const updateUserShortUrl = async (id, userId, updates = {}) => {
    const normalized = { ...updates };
    if (Object.prototype.hasOwnProperty.call(normalized, 'tags')) {
        normalized.tags = normalizeTags(normalized.tags);
    }

    const updated = await updateShortUrlById(id, userId, normalized);
    if (Object.prototype.hasOwnProperty.call(normalized, 'folder')) {
        await syncLinkFolderMembership(userId, updated._id, updated.folder);
    }
    return updated;
};

export const deleteUserShortUrl = async (id, userId) => {
    const removed = await deleteShortUrlById(id, userId);
    await syncLinkFolderMembership(userId, removed._id, '');
    return removed;
};

export const transferUserShortUrl = async (id, userId, email) => {
    if (!email) throw new AppError('Target email is required', 400);
    const target = await findUserByEmail(String(email).trim().toLowerCase());
    if (!target) throw new AppError('Target user not found', 404);

    const updated = await transferShortUrlToUserId(id, userId, target._id);
    await syncLinkFolderMembership(userId, updated._id, '');
    return updated;
};

export const recordClickLocation = async ({ shortUrl, latitude, longitude, visitorId }) => {
    if (!shortUrl || typeof shortUrl !== 'string') {
        throw new AppError('Short URL is required.', 400);
    }

    if (typeof latitude !== 'number' || !Number.isFinite(latitude) || typeof longitude !== 'number' || !Number.isFinite(longitude)) {
        throw new AppError('Valid latitude and longitude are required.', 400);
    }

    const urlEntry = await urlSchema.findOne({ shortUrl }).select('_id clickEvents');
    if (!urlEntry) {
        throw new AppError('Short URL not found.', 404);
    }

    if (!urlEntry.clickEvents?.length) {
        throw new AppError('No click events found for this URL.', 404);
    }

    let targetIndex = -1;
    if (visitorId) {
        for (let i = urlEntry.clickEvents.length - 1; i >= 0; i -= 1) {
            if (urlEntry.clickEvents[i].visitorId === visitorId) {
                targetIndex = i;
                break;
            }
        }
    } else {
        targetIndex = urlEntry.clickEvents.length - 1;
    }

    if (targetIndex < 0) {
        return { updated: false };
    }

    await urlSchema.updateOne(
        { _id: urlEntry._id },
        {
            $set: {
                [`clickEvents.${targetIndex}.latitude`]: latitude,
                [`clickEvents.${targetIndex}.longitude`]: longitude,
            },
        }
    );

    return { updated: true };
};

export const buildAnalytics = (urls, now = Date.now()) => {
    const totalUrls = urls.length;
    const totalClicks = urls.reduce((sum, item) => sum + (item.clicks || 0), 0);
    const uniqueClicks = urls.reduce((sum, item) => sum + (item.uniqueClicks || 0), 0);
    const topUrl = [...urls].sort((a, b) => (b.clicks || 0) - (a.clicks || 0))[0] || null;
    const recentUrls = urls.slice(0, 5);

    const clickEvents = urls.flatMap((item) =>
        (item.clickEvents || []).map((event) => ({
            shortUrl: item.shortUrl,
            clickedAt: event.clickedAt || item.lastClickedAt || item.createdAt,
            referrer: event.referrer || 'Direct',
            country: getCountryLabel(event.country),
            region: event.region || 'Unknown',
            city: event.city || 'Unknown',
            latitude: typeof event.latitude === 'number' ? event.latitude : null,
            longitude: typeof event.longitude === 'number' ? event.longitude : null,
            device: getDeviceLabel(event.device),
            browser: event.browser || 'Unknown',
        }))
    );

    const countBy = (items, selector) => {
        const counts = new Map();
        items.forEach((item) => {
            const key = selector(item) || 'Unknown';
            counts.set(key, (counts.get(key) || 0) + 1);
        });

        return [...counts.entries()]
            .sort((first, second) => second[1] - first[1])
            .map(([label, value]) => ({ label, value }));
    };

    const currentHourStart = new Date(now);
    currentHourStart.setMinutes(0, 0, 0);
    const windowStartMs = currentHourStart.getTime() - 23 * 3600_000;
    const windowEndMs = currentHourStart.getTime() + 3600_000;

    const realtimeClicks = [];
    const bucketMap = new Map();
    for (let offset = 23; offset >= 0; offset -= 1) {
        const slotMs = currentHourStart.getTime() - offset * 3600_000;
        const slotDate = new Date(slotMs);
        const entry = {
            label: `${slotDate.getHours().toString().padStart(2, '0')}:00`,
            value: 0,
        };
        realtimeClicks.push(entry);
        bucketMap.set(slotMs, entry);
    }

    clickEvents.forEach((event) => {
        const eventMs = new Date(event.clickedAt).getTime();
        if (Number.isNaN(eventMs) || eventMs < windowStartMs || eventMs >= windowEndMs) {
            return;
        }
        const slotDate = new Date(eventMs);
        slotDate.setMinutes(0, 0, 0);
        const bucket = bucketMap.get(slotDate.getTime());
        if (bucket) bucket.value += 1;
    });

    const topReferrers = countBy(clickEvents, (event) => event.referrer).slice(0, 8);
    const trafficByCountry = countBy(clickEvents, (event) => event.country).slice(0, 8);
    const trafficByCity = countBy(clickEvents, (event) => {
        const city = event.city || 'Unknown';
        const region = event.region || '';
        if (city === 'Unknown' && !region) return 'Unknown';
        return region ? `${city}, ${region}` : city;
    }).slice(0, 8);
    const trafficByDevice = countBy(clickEvents, (event) => event.device).slice(0, 8);
    const trafficByBrowser = countBy(clickEvents, (event) => event.browser).slice(0, 8);
    const clickMapPoints = clickEvents
        .filter((event) => typeof event.latitude === 'number' && typeof event.longitude === 'number')
        .map((event) => ({
            shortUrl: event.shortUrl,
            city: event.city,
            region: event.region,
            country: event.country,
            latitude: event.latitude,
            longitude: event.longitude,
            device: event.device,
            clickedAt: event.clickedAt,
        }));

    return {
        totalUrls,
        totalClicks,
        uniqueClicks,
        averageClicks: totalUrls ? Number((totalClicks / totalUrls).toFixed(1)) : 0,
        realtimeClicks,
        topReferrers,
        trafficByCountry,
        trafficByCity,
        trafficByDevice,
        trafficByBrowser,
        clickMapPoints,
        topUrl: topUrl
            ? {
                  id: topUrl._id,
                  originalUrl: topUrl.originalUrl,
                  shortUrl: buildFullShortUrl(topUrl.shortUrl),
                  clicks: topUrl.clicks,
                  uniqueClicks: topUrl.uniqueClicks || 0,
                  createdAt: topUrl.createdAt,
              }
            : null,
        recentUrls: recentUrls.map((item) => ({
            id: item._id,
            originalUrl: item.originalUrl,
            shortUrl: buildFullShortUrl(item.shortUrl),
            clicks: item.clicks,
            uniqueClicks: item.uniqueClicks || 0,
            createdAt: item.createdAt,
        })),
    };
};

export const getUserUrlAnalytics = async (userId) => {
    const urls = await getUserShortUrls(userId);
    return buildAnalytics(urls);
};

export const getSingleUserUrlAnalytics = async (userId, shortUrlAlias) => {
    if (!userId) throw new AppError('User id is required.', 400);
    const target = await getUserShortUrlByAlias(userId, shortUrlAlias);
    if (!target) {
        throw new AppError('URL not found or not owned by user', 404);
    }
    return buildAnalytics([target]);
};
