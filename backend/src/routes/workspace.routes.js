
import express from 'express';
import { createWorkspace , getWorkspaces} from '../controllers/workspace.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', authMiddleware, createWorkspace);
router.get('/', authMiddleware, getWorkspaces);
export default router;
