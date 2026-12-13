import {
    createShortUrl as createShortUrlService,
    buildFullShortUrl,
    getUserShortUrls,
    getUserDraftUrls,
    getUserArchivedShortUrls,
    getUserTags,
    getUserUrlsByTag,
    updateUserShortUrl,
    deleteUserShortUrl,
    transferUserShortUrl,
    recordClickLocation,
    getUserUrlAnalytics,
    getSingleUserUrlAnalytics,
} from '../services/shortUrl.service.js';
import { recordShortUrlClick } from '../dao/shortUrl.js';
import { AppError, asyncHandler } from '../utils/httpError.js';

const serializeShortUrl = (item) => ({
    id: item._id,
    originalUrl: item.originalUrl,
    shortUrl: buildFullShortUrl(item.shortUrl),
    folder: item.folder || '',
    clicks: item.clicks,
    createdAt: item.createdAt,
    qrCodeUrl: item.qrCodeUrl || '',
});

export const createShortUrl = asyncHandler(async (req, res) => {
    const { url, slug, customAlias, tags, comments, title, description, folder, isDraft } = req.body;
    const shortAlias = slug || customAlias;

    const opts = {
        tags,
        comments: comments || '',
        title: title || '',
        description: description || '',
        folder: folder || '',
        isDraft: !!isDraft,
    };

    const result = await createShortUrlService({
        url,
        userId: req.user?._id || null,
        slug: shortAlias || null,
        opts,
    });

    res.status(201).json({
        shortUrl: buildFullShortUrl(result.shortUrl),
        qrCodeUrl: result.qrCodeUrl || '',
    });
});

export const redirectFromShortUrl = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const url = await recordShortUrlClick(id, req, res);

    if (!url) {
        throw new AppError('Short URL not found.', 404);
    }

    res.redirect(url);
});

export const getMyShortUrls = asyncHandler(async (req, res) => {
    const [urls, drafts] = await Promise.all([
        getUserShortUrls(req.user._id),
        getUserDraftUrls(req.user._id),
    ]);

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');

    res.status(200).json({
        urls: urls.map(serializeShortUrl),
        drafts: drafts.map((item) => ({
            id: item._id,
            destination: item.originalUrl,
            alias: item.shortUrl,
            tags: item.tags?.join(', ') || '',
            comments: item.comments || '',
            folder: item.folder || '',
            title: item.title || '',
            description: item.description || '',
            updatedAt: item.createdAt || new Date().toISOString(),
        })),
    });
});

export const getMyShortUrlAnalytics = asyncHandler(async (req, res) => {
    const analytics = await getUserUrlAnalytics(req.user._id);
    res.status(200).json(analytics);
});

export const getSingleShortUrlAnalytics = asyncHandler(async (req, res) => {
    const { shortUrl } = req.params;
    const analytics = await getSingleUserUrlAnalytics(req.user._id, shortUrl);
    res.status(200).json(analytics);
});

export const recordLocationForClick = asyncHandler(async (req, res) => {
    const { shortUrl, latitude, longitude, visitorId } = req.body || {};
    const { updated } = await recordClickLocation({ shortUrl, latitude, longitude, visitorId });

    res.status(200).json({
        success: true,
        message: updated ? 'Location recorded' : 'No matching click event found',
        updated,
    });
});

export const updateShortUrl = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!id) throw new AppError('URL id is required', 400);

    const updated = await updateUserShortUrl(id, req.user._id, req.body || {});
    res.status(200).json({
        success: true,
        url: {
            ...serializeShortUrl(updated),
            archived: !!updated.archived,
        },
    });
});

export const deleteShortUrl = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!id) throw new AppError('URL id is required', 400);

    await deleteUserShortUrl(id, req.user._id);
    res.status(200).json({ success: true });
});

export const transferShortUrl = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { email } = req.body || {};
    if (!id) throw new AppError('URL id is required', 400);

    const updated = await transferUserShortUrl(id, req.user._id, email);
    res.status(200).json({ success: true, url: { id: updated._id } });
});

export const getArchivedShortUrls = asyncHandler(async (req, res) => {
    const list = await getUserArchivedShortUrls(req.user._id);
    res.status(200).json({ urls: list.map(serializeShortUrl) });
});

export const getTags = asyncHandler(async (req, res) => {
    const tags = await getUserTags(req.user._id);
    res.status(200).json({ tags });
});

export const getUrlsByTag = asyncHandler(async (req, res) => {
    const { tag } = req.params;
    const urls = await getUserUrlsByTag(req.user._id, tag);
    res.status(200).json({ urls: urls.map(serializeShortUrl) });
});
