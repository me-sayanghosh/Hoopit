import User from '../models/user.model.js';
import { AppError } from '../utils/httpError.js';

export const findUserByEmail = async (email) => User.findOne({ email });

export const findUserById = async (id) => User.findById(id).select('-password -passwordResetCodeHash');

export const createUser = async (name, email, password) => User.create({ name, email, password });

export const updateUser = async (id, updates) => {
    const user = await User.findById(id);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    if (updates.name !== undefined) {
        user.name = updates.name;
    }

    await user.save();
    return user;
};

export const deleteUser = async (id) => {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    return user;
};
