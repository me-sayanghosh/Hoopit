import Folder from '../models/folder.model.js';
import {
    listFoldersByOwner,
    createFolder as daoCreateFolder,
    updateFolder as daoUpdateFolder,
    deleteFolder as daoDeleteFolder,
} from '../dao/folder.js';
import { AppError } from '../utils/httpError.js';

const assertFolderName = (name) => {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (!trimmed) {
        throw new AppError('Folder name is required.', 400);
    }
    return trimmed;
};

export const getOwnerFolders = async (ownerId) => listFoldersByOwner(ownerId);

export const createOwnerFolder = async ({ name, description = '', shortUrlIds = [], ownerId }) => {
    const trimmedName = assertFolderName(name);
    return daoCreateFolder({
        name: trimmedName,
        description,
        shortUrlIds,
        ownerId,
    });
};

export const updateOwnerFolder = async (folderId, { name, description = '', shortUrlIds = [] }, ownerId) => {
    const trimmedName = assertFolderName(name);
    return daoUpdateFolder(
        folderId,
        {
            name: trimmedName,
            description,
            shortUrlIds,
        },
        ownerId
    );
};

export const deleteOwnerFolder = async (folderId, ownerId) => daoDeleteFolder(folderId, ownerId);

export const syncLinkFolderMembership = async (ownerId, linkId, folderName) => {
    if (!ownerId || !linkId) return;

    const cleanFolder = typeof folderName === 'string' ? folderName.trim() : '';

    await Folder.updateMany(
        { owner: ownerId, shortUrls: linkId, ...(cleanFolder ? { name: { $ne: cleanFolder } } : {}) },
        { $pull: { shortUrls: linkId } }
    );

    if (cleanFolder) {
        await Folder.updateOne(
            { owner: ownerId, name: cleanFolder },
            { $addToSet: { shortUrls: linkId } }
        );
    }
};
