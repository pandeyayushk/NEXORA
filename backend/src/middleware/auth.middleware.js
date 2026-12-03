
import { verifyToken } from '../utils/token.js';

const authMiddleware = (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required',
            });
        }

        const decoded = verifyToken(token);

        req.user = {
            id: decoded.userId,
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
        });
    }
};

export default authMiddleware;
