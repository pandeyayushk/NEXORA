import { body, param, query } from 'express-validator';
import {
    onlyAllowedBodyFields,
    onlyAllowedQueryFields,
} from './common.validator.js';
import { workspaceIdValidation } from './workspace.validator.js';

const taskFields = ['title', 'description', 'priority', 'status', 'assignee', 'dueDate'];

export const taskIdValidation = [
    ...workspaceIdValidation,
    param('taskId').isMongoId().withMessage('Please provide a valid task ID'),
];

export const createTaskValidation = [
    ...workspaceIdValidation,
    body('title')
        .isString()
        .withMessage('Task title must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Task title is required'),
    body('description')
        .optional({ nullable: true })
        .isString()
        .withMessage('Task description must be a string')
        .bail()
        .trim(),
    body('priority')
        .optional()
        .isIn(['LOW', 'MEDIUM', 'HIGH'])
        .withMessage('Priority must be LOW, MEDIUM, or HIGH'),
    body('assignee')
        .optional({ nullable: true })
        .isMongoId()
        .withMessage('Assignee must be a valid user ID'),
    body('dueDate')
        .optional({ nullable: true })
        .isISO8601({ strict: true })
        .withMessage('Due date must be a valid ISO 8601 date'),
    onlyAllowedBodyFields(['title', 'description', 'priority', 'assignee', 'dueDate']),
];

export const listTasksValidation = [
    ...workspaceIdValidation,
    query('status')
        .optional()
        .isIn(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'])
        .withMessage('Status is invalid'),
    query('priority')
        .optional()
        .isIn(['LOW', 'MEDIUM', 'HIGH'])
        .withMessage('Priority is invalid'),
    query('assignee')
        .optional()
        .isMongoId()
        .withMessage('Assignee must be a valid user ID'),
    onlyAllowedQueryFields(['status', 'priority', 'assignee']),
];

export const myTasksValidation = [
    query('status')
        .optional()
        .isIn(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'])
        .withMessage('Status is invalid'),
    query('priority')
        .optional()
        .isIn(['LOW', 'MEDIUM', 'HIGH'])
        .withMessage('Priority is invalid'),
    query('workspaceId')
        .optional()
        .isMongoId()
        .withMessage('Workspace ID must be valid'),
    onlyAllowedQueryFields(['status', 'priority', 'workspaceId']),
];

export const updateTaskValidation = [
    ...taskIdValidation,
    body('title')
        .optional()
        .isString()
        .withMessage('Task title must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Task title cannot be empty'),
    body('description')
        .optional({ nullable: true })
        .isString()
        .withMessage('Task description must be a string')
        .bail()
        .trim(),
    body('priority')
        .optional()
        .isIn(['LOW', 'MEDIUM', 'HIGH'])
        .withMessage('Priority must be LOW, MEDIUM, or HIGH'),
    body('status')
        .optional()
        .isIn(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'])
        .withMessage('Status is invalid'),
    body('assignee')
        .optional({ nullable: true })
        .isMongoId()
        .withMessage('Assignee must be a valid user ID'),
    body('dueDate')
        .optional({ nullable: true })
        .isISO8601({ strict: true })
        .withMessage('Due date must be a valid ISO 8601 date'),
    body('dueDate').optional({ nullable: true }).toDate(),
    onlyAllowedBodyFields(taskFields),
];
