
import express from 'express';
import {
    createWorkspace,
    getWorkspaces,
    getWorkspaceById,
    updateWorkspace,
    deleteWorkspace,
} from '../controllers/workspace.controller.js';
import {
    addWorkspaceMember,
    getWorkspaceMembers,
    removeWorkspaceMember,
    updateWorkspaceMember,
} from '../controllers/membership.controller.js';
import {
    createTask,
    deleteTask,
    getTaskById,
    getWorkspaceTasks,
    updateTask,
} from '../controllers/task.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import validate from '../middleware/validation.middleware.js';
import {
    requireWorkspaceMember,
    requireWorkspaceOwner,
} from '../middleware/workspaceAccess.middleware.js';
import {
    createWorkspaceValidation,
    addWorkspaceMemberValidation,
    updateWorkspaceValidation,
    updateWorkspaceMemberValidation,
    workspaceIdValidation,
    workspaceMemberIdValidation,
} from '../validators/workspace.validator.js';
import {
    createTaskValidation,
    listTasksValidation,
    taskIdValidation,
    updateTaskValidation,
} from '../validators/task.validator.js';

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
router.get(
    '/:workspaceId/members',
    authMiddleware,
    workspaceIdValidation,
    validate,
    requireWorkspaceMember,
    getWorkspaceMembers
);
router.post(
    '/:workspaceId/members',
    authMiddleware,
    addWorkspaceMemberValidation,
    validate,
    requireWorkspaceOwner,
    addWorkspaceMember
);
router.patch(
    '/:workspaceId/members/:memberId',
    authMiddleware,
    updateWorkspaceMemberValidation,
    validate,
    requireWorkspaceOwner,
    updateWorkspaceMember
);
router.delete(
    '/:workspaceId/members/:memberId',
    authMiddleware,
    workspaceMemberIdValidation,
    validate,
    requireWorkspaceOwner,
    removeWorkspaceMember
);
router.post(
    '/:workspaceId/tasks',
    authMiddleware,
    createTaskValidation,
    validate,
    requireWorkspaceMember,
    createTask
);
router.get(
    '/:workspaceId/tasks',
    authMiddleware,
    listTasksValidation,
    validate,
    requireWorkspaceMember,
    getWorkspaceTasks
);
router.get(
    '/:workspaceId/tasks/:taskId',
    authMiddleware,
    taskIdValidation,
    validate,
    requireWorkspaceMember,
    getTaskById
);
router.patch(
    '/:workspaceId/tasks/:taskId',
    authMiddleware,
    updateTaskValidation,
    validate,
    requireWorkspaceMember,
    updateTask
);
router.delete(
    '/:workspaceId/tasks/:taskId',
    authMiddleware,
    taskIdValidation,
    validate,
    requireWorkspaceMember,
    deleteTask
);
export default router;
