import rateLimit from 'express-rate-limit';
import { RateLimitError } from '../types/errors.types.js';

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP
 */
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window
    message: 'Too many requests from this IP, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        throw new RateLimitError('Too many requests, please try again later');
    },
});

/**
 * Strict rate limiter for AI endpoints
 * 10 requests per 15 minutes per IP
 */
export const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 requests per window
    message: 'AI rate limit exceeded, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        throw new RateLimitError('AI rate limit exceeded, please try again in a few minutes');
    },
});

/**
 * Auth rate limiter for login/signup
 * 5 requests per 15 minutes per IP
 */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    message: 'Too many authentication attempts, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // Don't count successful requests
    handler: (req, res) => {
        throw new RateLimitError('Too many authentication attempts, please try again later');
    },
});

/**
 * Export rate limiter
 * 20 exports per hour per IP
 */
export const exportLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // 20 requests per window
    message: 'Export rate limit exceeded, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        throw new RateLimitError('Export rate limit exceeded, please try again in an hour');
    },
});
