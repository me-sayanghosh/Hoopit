import { asyncHandler } from '../utils/httpError.js';
import {
    getOwnerFolders,
    createOwnerFolder,
    updateOwnerFolder,
    deleteOwnerFolder,
} from '../services/folder.service.js';

export const getFolders = asyncHandler(async (req, res) => {
    const folders = await getOwnerFolders(req.user._id);
    res.status(200).json({ folders });
});

export const postFolder = asyncHandler(async (req, res) => {
    const { name, description, shortUrlIds } = req.body || {};
    const folder = await createOwnerFolder({
        name,
        description,
        shortUrlIds,
        ownerId: req.user._id,
    });

    res.status(201).json({ folder });
});

export const putFolder = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, shortUrlIds } = req.body || {};
    const folder = await updateOwnerFolder(
        id,
        { name, description, shortUrlIds },
        req.user._id
    );

    res.status(200).json({ folder });
});

export const deleteFolder = asyncHandler(async (req, res) => {
    const { id } = req.params;
    await deleteOwnerFolder(id, req.user._id);
    res.status(200).json({ success: true });
});
