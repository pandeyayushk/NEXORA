import dotenv from 'dotenv';
dotenv.config()


export const env={
    PORT:process.env.PORT || 5000,
    NODE_ENV: process.env.NODE_ENV || 'development',
    MONGODB_USERNAME:process.env.MONGODB_USERNAME,
    MONGODB_PASSWORD:process.env.MONGODB_PASSWORD,
    MONGODB_URI:process.env.MONGODB_URI
}