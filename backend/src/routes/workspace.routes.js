
import express from 'express';
import {
    createWorkspace,
    getWorkspaces,
    getWorkspaceById,
    updateWorkspace,
    deleteWorkspace,
} from '../controllers/workspace.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validation.middleware.js';
import {
    requireWorkspaceOwner,
} from '../middleware/workspaceAccess.middleware.js';
import {
    createWorkspaceValidation,
    updateWorkspaceValidation,
    workspaceIdValidation,
} from '../validators/workspace.validator.js';

const router = express.Router();

router.post('/', authMiddleware, createWorkspaceValidation, validate, createWorkspace);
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
    requireWorkspaceOwner,
    updateWorkspace
);
router.delete(
    '/:workspaceId',
    authMiddleware,
    workspaceIdValidation,
    validate,
    requireWorkspaceOwner,
    deleteWorkspace
);
export default router;
