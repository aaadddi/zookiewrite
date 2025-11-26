import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { ValidationError } from '../types/errors.types.js';

/**
 * Middleware to validate request body against a Zod schema
 */
export function validateBody(schema: AnyZodObject) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = await schema.parseAsync(req.body);
            next();
        } catch (error) {
            next(error);
        }
    };
}

/**
 * Middleware to validate request params against a Zod schema
 */
export function validateParams(schema: AnyZodObject) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            req.params = await schema.parseAsync(req.params);
            next();
        } catch (error) {
            next(error);
        }
    };
}

/**
 * Middleware to validate request query against a Zod schema
 */
export function validateQuery(schema: AnyZodObject) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            req.query = await schema.parseAsync(req.query);
            next();
        } catch (error) {
            next(error);
        }
    };
}
