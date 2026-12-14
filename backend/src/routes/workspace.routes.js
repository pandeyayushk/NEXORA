
import express from 'express';
import {
    createWorkspace,
    getWorkspaces,
    getWorkspaceById,
    updateWorkspace,
} from '../controllers/workspace.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validation.middleware.js';
import {
    updateWorkspaceValidation,
    workspaceIdValidation,
} from '../validators/workspace.validator.js';

const router = express.Router();

router.post('/', authMiddleware, createWorkspace);
router.get('/', authMiddleware, getWorkspaces);
router.get(
    '/:workspaceId',
    authMiddleware,
    workspaceIdValidation,
    validate,
    getWorkspaceById
);
router.patch(
    '/:workspaceId',
    authMiddleware,
    updateWorkspaceValidation,
    validate,
    updateWorkspace
);
export default router;
