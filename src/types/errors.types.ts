// Error codes for the application
export const ErrorCodes = {
    // Authentication errors (1000-1099)
    UNAUTHORIZED: 'AUTH_001',
    INVALID_CREDENTIALS: 'AUTH_002',
    TOKEN_EXPIRED: 'AUTH_003',
    FORBIDDEN: 'AUTH_004',

    // Validation errors (1100-1199)
    VALIDATION_ERROR: 'VAL_001',
    INVALID_INPUT: 'VAL_002',
    MISSING_REQUIRED_FIELD: 'VAL_003',

    // Resource errors (1200-1299)
    NOT_FOUND: 'RES_001',
    ALREADY_EXISTS: 'RES_002',
    CONFLICT: 'RES_003',

    // Document errors (1300-1399)
    DOCUMENT_NOT_FOUND: 'DOC_001',
    DOCUMENT_ACCESS_DENIED: 'DOC_002',
    DOCUMENT_LOCKED: 'DOC_003',
    PAGE_NOT_FOUND: 'DOC_004',
    INVALID_PAGE_ORDER: 'DOC_005',

    // AI errors (1400-1499)
    AI_SERVICE_ERROR: 'AI_001',
    AI_RATE_LIMIT: 'AI_002',
    AI_INVALID_REQUEST: 'AI_003',

    // Export errors (1500-1599)
    EXPORT_FAILED: 'EXP_001',
    UNSUPPORTED_FORMAT: 'EXP_002',

    // Server errors (1600-1699)
    INTERNAL_ERROR: 'SRV_001',
    DATABASE_ERROR: 'SRV_002',
    SERVICE_UNAVAILABLE: 'SRV_003',

    // Rate limiting (1700-1799)
    RATE_LIMIT_EXCEEDED: 'RATE_001',
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];

// Base application error
export class AppError extends Error {
    public readonly statusCode: number;
    public readonly code: ErrorCode;
    public readonly isOperational: boolean;

    constructor(
        message: string,
        statusCode: number = 500,
        code: ErrorCode = ErrorCodes.INTERNAL_ERROR,
        isOperational: boolean = true
    ) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = isOperational;

        Error.captureStackTrace(this, this.constructor);
    }
}

// Specific error classes
export class ValidationError extends AppError {
    constructor(message: string, code: ErrorCode = ErrorCodes.VALIDATION_ERROR) {
        super(message, 400, code);
    }
}

export class NotFoundError extends AppError {
    constructor(message: string = 'Resource not found', code: ErrorCode = ErrorCodes.NOT_FOUND) {
        super(message, 404, code);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message: string = 'Unauthorized', code: ErrorCode = ErrorCodes.UNAUTHORIZED) {
        super(message, 401, code);
    }
}

export class ForbiddenError extends AppError {
    constructor(message: string = 'Forbidden', code: ErrorCode = ErrorCodes.FORBIDDEN) {
        super(message, 403, code);
    }
}

export class ConflictError extends AppError {
    constructor(message: string = 'Resource conflict', code: ErrorCode = ErrorCodes.CONFLICT) {
        super(message, 409, code);
    }
}

export class RateLimitError extends AppError {
    constructor(message: string = 'Rate limit exceeded', code: ErrorCode = ErrorCodes.RATE_LIMIT_EXCEEDED) {
        super(message, 429, code);
    }
}

export class ServiceError extends AppError {
    constructor(message: string = 'Service unavailable', code: ErrorCode = ErrorCodes.SERVICE_UNAVAILABLE) {
        super(message, 503, code);
    }
}

// Error response interface
export interface ErrorResponse {
    success: false;
    error: {
        code: ErrorCode;
        message: string;
        details?: any;
        stack?: string;
    };
}
