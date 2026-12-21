import mongoose from 'mongoose'
import {env} from './env.js'


const connectDB=async()=>{
    if (!env.MONGODB_URI) {
        throw new Error('MONGODB_URI is required to connect to MongoDB');
    }

    try {
        await mongoose.connect(env.MONGODB_URI);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error('MongoDB connection failed:', error.name || 'Database error');
        throw new Error('MongoDB connection failed');
    }
}

export default connectDB;
