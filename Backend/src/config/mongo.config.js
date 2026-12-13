import mongoose from 'mongoose';

const connectDB = async () => {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        throw new Error('MONGO_URI is not set in environment');
    }

    try {
        await mongoose.connect(uri);
        console.log('MongoDB connected');
    } catch (err) {
        throw new Error(`MongoDB connection failed: ${err.message}`, { cause: err });
    }
};

export default connectDB;
