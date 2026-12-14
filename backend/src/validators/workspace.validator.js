import { body, param } from 'express-validator';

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

    body().custom((value) => {
        if (!value || typeof value !== 'object' || Array.isArray(value)) {
            throw new Error('Request body must be an object');
        }

        const fields = Object.keys(value);
        if (fields.length === 0) {
            throw new Error('Provide a workspace name or description to update');
        }

        if (fields.some((field) => !['name', 'description'].includes(field))) {
            throw new Error('Only workspace name and description can be updated');
        }

        return true;
    }),
];

