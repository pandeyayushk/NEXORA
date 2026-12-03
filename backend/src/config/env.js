import dotenv from 'dotenv';
dotenv.config()


export const env={
    PORT:process.env.PORT || 5000,
    NODE_ENV: process.env.NODE_ENV || 'development',
    MONGODB_USERNAME:process.env.MONGODB_USERNAME,
    MONGODB_PASSWORD:process.env.MONGODB_PASSWORD,
    MONGODB_URI:process.env.MONGODB_URI,
    JWT_SECRET:process.env.JWT_SECRET,
    JWT_ACCESS_EXPIRES_IN:process.env.JWT_ACCESS_EXPIRES_IN,
    JWT_REFRESH_EXPIRES_IN:process.env.JWT_REFRESH_EXPIRES_IN,
}