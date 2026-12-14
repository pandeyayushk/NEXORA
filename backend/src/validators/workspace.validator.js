import { param } from 'express-validator';

export const workspaceIdValidation = [
    param('workspaceId')
        .isMongoId()
        .withMessage('Please provide a valid workspace ID'),
];

