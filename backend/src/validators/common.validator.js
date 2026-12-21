import { body, query } from 'express-validator';

export const onlyAllowedBodyFields = (allowedFields, requireField = true) =>
    body().custom((value) => {
        if (!value || typeof value !== 'object' || Array.isArray(value)) {
            throw new Error('Request body must be an object');
        }

        const fields = Object.keys(value);
        if (requireField && fields.length === 0) {
            throw new Error('Request body cannot be empty');
        }

        const unsupportedFields = fields.filter(
            (field) => !allowedFields.includes(field)
        );
        if (unsupportedFields.length > 0) {
            throw new Error(`Unsupported fields: ${unsupportedFields.join(', ')}`);
        }

        return true;
    });

export const onlyAllowedQueryFields = (allowedFields) =>
    query().custom((value) => {
        const unsupportedFields = Object.keys(value).filter(
            (field) => !allowedFields.includes(field)
        );
        if (unsupportedFields.length > 0) {
            throw new Error(`Unsupported query fields: ${unsupportedFields.join(', ')}`);
        }

        return true;
    });
