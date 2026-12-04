
import express from 'express';
import { login, register, getMe, logout } from '../controllers/auth.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validation.middleware.js';
import {registerValidation,loginValidation,} from '../validators/auth.validator.js';

const router = express.Router();

router.post('/register', registerValidation,validate,register);
router.post('/login', loginValidation,validate,login);
router.get('/me', authMiddleware, getMe);
router.post('/logout',logout);

export default router;
