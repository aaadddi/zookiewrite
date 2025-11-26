import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { ValidationError, ConflictError, ErrorCodes } from '../types/errors.types.js';

/**
 * Register a new user with email and password
 * POST /api/auth/register
 */
export async function register(req: Request, res: Response): Promise<void> {
    const { email, password, name } = req.body;

    // Validate input
    if (!email || !password) {
        throw new ValidationError('Email and password are required', ErrorCodes.MISSING_REQUIRED_FIELD);
    }

    if (password.length < 8) {
        throw new ValidationError('Password must be at least 8 characters long');
    }

    // Check if user already exists
    const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, email.toLowerCase()))
        .limit(1);

    if (existingUser) {
        throw new ConflictError('User with this email already exists', ErrorCodes.ALREADY_EXISTS);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const [newUser] = await db
        .insert(users)
        .values({
            email: email.toLowerCase(),
            name: name || email.split('@')[0],
            passwordHash: hashedPassword,
        })
        .returning();

    res.status(201).json({
        success: true,
        data: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
        },
        message: 'Account created successfully',
    });
}

/**
 * Login with email and password
 * POST /api/auth/login
 */
export async function login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
        throw new ValidationError('Email and password are required', ErrorCodes.MISSING_REQUIRED_FIELD);
    }

    // Find user
    const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email.toLowerCase()))
        .limit(1);

    if (!user || !user.passwordHash) {
        throw new ValidationError('Invalid email or password', ErrorCodes.INVALID_CREDENTIALS);
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.passwordHash);

    if (!isValid) {
        throw new ValidationError('Invalid email or password', ErrorCodes.INVALID_CREDENTIALS);
    }

    res.json({
        success: true,
        data: {
            id: user.id,
            email: user.email,
            name: user.name,
        },
    });
}
