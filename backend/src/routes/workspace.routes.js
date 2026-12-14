
import express from 'express';
import {
    createWorkspace,
    getWorkspaces,
    getWorkspaceById,
} from '../controllers/workspace.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validation.middleware.js';
import { workspaceIdValidation } from '../validators/workspace.validator.js';

const router = express.Router();

router.post('/', authMiddleware, createWorkspace);
router.get('/', authMiddleware, getWorkspaces);
router.get('/:workspaceId', authMiddleware, workspaceIdValidation, validate, getWorkspaceById);
export default router;
