import { Request, Response, NextFunction } from 'express';
import { AppError, ErrorResponse, ErrorCodes } from '../types/errors.types.js';
import { ZodError } from 'zod';

/**
 * Enhanced error handler with support for custom error classes and error codes
 */
export function errorHandler(
    err: Error | AppError,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    // Log error details
    console.error('Error occurred:', {
        message: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString(),
    });

    // Handle Zod validation errors
    if (err instanceof ZodError) {
        const response: ErrorResponse = {
            success: false,
            error: {
                code: ErrorCodes.VALIDATION_ERROR,
                message: 'Validation failed',
                details: err.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })),
            },
        };

        res.status(400).json(response);
        return;
    }

    // Handle custom AppError instances
    if (err instanceof AppError) {
        const response: ErrorResponse = {
            success: false,
            error: {
                code: err.code,
                message: err.message,
            },
        };

        // Include stack trace in development
        if (process.env.NODE_ENV === 'development') {
            response.error.stack = err.stack;
        }

        res.status(err.statusCode).json(response);
        return;
    }

    // Handle generic errors
    const response: ErrorResponse = {
        success: false,
        error: {
            code: ErrorCodes.INTERNAL_ERROR,
            message: process.env.NODE_ENV === 'production'
                ? 'An unexpected error occurred'
                : err.message,
        },
    };

    if (process.env.NODE_ENV === 'development') {
        response.error.stack = err.stack;
    }

    res.status(500).json(response);
}

/**
 * 404 handler for unknown routes
 */
export function notFoundHandler(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const response: ErrorResponse = {
        success: false,
        error: {
            code: ErrorCodes.NOT_FOUND,
            message: `Route ${req.method} ${req.path} not found`,
        },
    };

    res.status(404).json(response);
}

/**
 * Async error wrapper to catch errors in async route handlers
 */
export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
