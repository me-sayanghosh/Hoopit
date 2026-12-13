import Folder from '../models/folder.model.js';
import urlSchema from '../models/shorturl.model.js';
import { AppError } from '../utils/httpError.js';

const POPULATE_SHORT_URLS = { path: 'shortUrls', select: '_id shortUrl originalUrl folder' };

const normalizeShortUrlIds = (value) => {
    if (!Array.isArray(value)) return [];
    return [...new Set(value.map((item) => String(item)).filter(Boolean))];
};

const ensureOwnedShortUrls = async (shortUrlIds, ownerId) => {
    if (!shortUrlIds.length) return [];

    const urls = await urlSchema.find({ _id: { $in: shortUrlIds }, user: ownerId }).select('_id');
    if (urls.length !== shortUrlIds.length) {
        throw new AppError('One or more selected links do not belong to you.', 403);
    }

    return urls;
};

const mapFolder = (folder) => ({
    id: folder._id,
    name: folder.name,
    description: folder.description,
    owner: folder.owner,
    shortUrls: (folder.shortUrls || []).map((item) => ({
        id: item._id,
        shortUrl: item.shortUrl,
        originalUrl: item.originalUrl,
        folder: item.folder || '',
    })),
    shortUrlIds: (folder.shortUrls || []).map((item) => item._id),
    createdAt: folder.createdAt,
    updatedAt: folder.updatedAt,
});

export const listFoldersByOwner = async (ownerId) => {
    const folders = await Folder.find({ owner: ownerId })
        .populate(POPULATE_SHORT_URLS)
        .sort({ updatedAt: -1, createdAt: -1 });

    return folders.map(mapFolder);
};

export const createFolder = async ({ name, description = '', shortUrlIds = [], ownerId }) => {
    const trimmedName = String(name || '').trim();
    if (!trimmedName) {
        throw new AppError('Folder name is required.', 400);
    }

    const ids = normalizeShortUrlIds(shortUrlIds);
    await ensureOwnedShortUrls(ids, ownerId);

    const existing = await Folder.findOne({ owner: ownerId, name: trimmedName });
    if (existing) {
        throw new AppError('A folder with this name already exists.', 409);
    }

    const folder = await Folder.create({
        name: trimmedName,
        description: String(description || '').trim(),
        owner: ownerId,
        shortUrls: ids,
    });

    if (ids.length) {
        await urlSchema.updateMany(
            { _id: { $in: ids }, user: ownerId },
            { $set: { folder: trimmedName } }
        );
    }

    await folder.populate(POPULATE_SHORT_URLS);
    return mapFolder(folder);
};

export const updateFolder = async (folderId, { name, description = '', shortUrlIds = [] }, ownerId) => {
    const folder = await Folder.findOne({ _id: folderId, owner: ownerId });
    if (!folder) {
        throw new AppError('Folder not found.', 404);
    }

    const trimmedName = String(name || '').trim();
    if (!trimmedName) {
        throw new AppError('Folder name is required.', 400);
    }

    const ids = normalizeShortUrlIds(shortUrlIds);
    await ensureOwnedShortUrls(ids, ownerId);

    const conflict = await Folder.findOne({ owner: ownerId, name: trimmedName, _id: { $ne: folderId } });
    if (conflict) {
        throw new AppError('A folder with this name already exists.', 409);
    }

    const previousIds = (folder.shortUrls || []).map((item) => String(item));
    const previousName = folder.name;

    folder.name = trimmedName;
    folder.description = String(description || '').trim();
    folder.shortUrls = ids;
    await folder.save();

    const addedIds = ids.filter((item) => !previousIds.includes(item));
    const removedIds = previousIds.filter((item) => !ids.includes(item));

    if (addedIds.length) {
        await urlSchema.updateMany(
            { _id: { $in: addedIds }, user: ownerId },
            { $set: { folder: trimmedName } }
        );
    }

    if (removedIds.length) {
        await urlSchema.updateMany(
            { _id: { $in: removedIds }, user: ownerId, folder: previousName },
            { $set: { folder: '' } }
        );
    }

    if (previousName !== trimmedName) {
        await urlSchema.updateMany(
            { user: ownerId, folder: previousName },
            { $set: { folder: trimmedName } }
        );
    }

    await folder.populate(POPULATE_SHORT_URLS);
    return mapFolder(folder);
};

export const deleteFolder = async (folderId, ownerId) => {
    const folder = await Folder.findOne({ _id: folderId, owner: ownerId });
    if (!folder) {
        throw new AppError('Folder not found.', 404);
    }

    const previousName = folder.name;
    await folder.deleteOne();
    await urlSchema.updateMany({ user: ownerId, folder: previousName }, { $set: { folder: '' } });

    return true;
};
