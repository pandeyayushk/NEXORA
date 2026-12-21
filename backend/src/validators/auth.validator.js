
import { body } from 'express-validator';
import { onlyAllowedBodyFields } from './common.validator.js';

export const registerValidation = [
    body('name')
        .isString()
        .withMessage('Name must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Name is required'),

    body('email')
        .isString()
        .withMessage('Email must be a string')
        .bail()
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),

    body('password')
        .isString()
        .withMessage('Password must be a string')
        .bail()
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long'),
    onlyAllowedBodyFields(['name', 'email', 'password']),
];

export const loginValidation = [
    body('email')
        .isString()
        .withMessage('Email must be a string')
        .bail()
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),

    body('password')
        .isString()
        .withMessage('Password must be a string')
        .bail()
        .notEmpty()
        .withMessage('Password is required'),
    onlyAllowedBodyFields(['email', 'password']),
];
