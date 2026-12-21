import { env } from '../config/env.js';

const allowedOrigins = env.CLIENT_ORIGINS
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const corsMiddleware = (req, res, next) => {
    const origin = req.get('Origin');

    if (origin && !allowedOrigins.includes(origin)) {
        return res.status(403).json({
            success: false,
            message: 'Origin is not allowed',
        });
    }

    if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.vary('Origin');
    }

    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
};

export default corsMiddleware;
