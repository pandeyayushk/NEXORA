import dotenv from 'dotenv';

dotenv.config();

const durationUnits = {
    ms: 1,
    millisecond: 1,
    milliseconds: 1,
    s: 1000,
    sec: 1000,
    second: 1000,
    seconds: 1000,
    m: 60 * 1000,
    min: 60 * 1000,
    minute: 60 * 1000,
    minutes: 60 * 1000,
    h: 60 * 60 * 1000,
    hr: 60 * 60 * 1000,
    hour: 60 * 60 * 1000,
    hours: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
    days: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    weeks: 7 * 24 * 60 * 60 * 1000,
    y: 365.25 * 24 * 60 * 60 * 1000,
    year: 365.25 * 24 * 60 * 60 * 1000,
    years: 365.25 * 24 * 60 * 60 * 1000,
};

const durationToMilliseconds = (duration) => {
    const match = /^\s*(\d+(?:\.\d+)?)\s*([a-z]+)?\s*$/i.exec(duration);
    if (!match) {
        throw new Error('JWT_ACCESS_EXPIRES_IN must be a valid duration');
    }

    const unit = (match[2] || 'ms').toLowerCase();
    if (!Object.hasOwn(durationUnits, unit)) {
        throw new Error('JWT_ACCESS_EXPIRES_IN uses an unsupported duration unit');
    }

    const milliseconds = Number(match[1]) * durationUnits[unit];
    if (!Number.isFinite(milliseconds) || milliseconds <= 0) {
        throw new Error('JWT_ACCESS_EXPIRES_IN must be greater than zero');
    }

    return milliseconds;
};

const jwtAccessExpiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const port = Number(process.env.PORT || 5000);

export const env = {
    PORT: port,
    NODE_ENV: process.env.NODE_ENV || 'development',
    CLIENT_ORIGINS: process.env.CLIENT_ORIGINS || 'http://localhost:5173',
    COOKIE_SAME_SITE: process.env.COOKIE_SAME_SITE || 'lax',
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_ACCESS_EXPIRES_IN: jwtAccessExpiresIn,
    JWT_ACCESS_COOKIE_MAX_AGE_MS: durationToMilliseconds(jwtAccessExpiresIn),
};

export const validateEnv = () => {
    const missing = ['MONGODB_URI', 'JWT_SECRET'].filter((key) => !env[key]);
    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    if (!Number.isInteger(env.PORT) || env.PORT < 1 || env.PORT > 65535) {
        throw new Error('PORT must be an integer between 1 and 65535');
    }

    if (!['lax', 'strict', 'none'].includes(env.COOKIE_SAME_SITE.toLowerCase())) {
        throw new Error('COOKIE_SAME_SITE must be lax, strict, or none');
    }
    if (
        env.COOKIE_SAME_SITE.toLowerCase() === 'none' &&
        env.NODE_ENV !== 'production'
    ) {
        throw new Error('COOKIE_SAME_SITE=none requires NODE_ENV=production');
    }

    if (!env.CLIENT_ORIGINS.split(',').some((origin) => origin.trim())) {
        throw new Error('CLIENT_ORIGINS must contain at least one origin');
    }
};
