import { body, param } from 'express-validator';
import { onlyAllowedBodyFields } from './common.validator.js';

export const createWorkspaceValidation = [
    body('name')
        .isString()
        .withMessage('Workspace name must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Workspace name is required'),
    body('description')
        .optional()
        .isString()
        .withMessage('Workspace description must be a string')
        .bail()
        .trim(),
    onlyAllowedBodyFields(['name', 'description']),
];

export const workspaceIdValidation = [
    param('workspaceId')
        .isMongoId()
        .withMessage('Please provide a valid workspace ID'),
];

export const updateWorkspaceValidation = [
    ...workspaceIdValidation,

    body('name')
        .optional()
        .isString()
        .withMessage('Workspace name must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Workspace name cannot be empty'),

    body('description')
        .optional()
        .isString()
        .withMessage('Workspace description must be a string')
        .bail()
        .trim(),

    onlyAllowedBodyFields(['name', 'description']),
];

