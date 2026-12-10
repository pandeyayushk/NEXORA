
import express from 'express';
import { createWorkspace } from '../controllers/workspace.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', authMiddleware, createWorkspace);

export default router;
