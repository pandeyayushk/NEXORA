import express from 'express';
import { getMyTasks } from '../controllers/task.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validation.middleware.js';
import { myTasksValidation } from '../validators/task.validator.js';

const router = express.Router();

router.get('/me', authMiddleware, myTasksValidation, validate, getMyTasks);

export default router;
