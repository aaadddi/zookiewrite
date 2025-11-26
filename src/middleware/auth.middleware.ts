import type { Request, Response, NextFunction } from 'express';
import { Auth } from '@auth/core';
import type { AuthConfig } from '@auth/core';
import { authConfig } from '../config/auth.config.js';

export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
        name?: string;
    };
}

async function getSession(req: Request): Promise<any> {
    try {
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
            if (value !== undefined) {
                headers.set(key, Array.isArray(value) ? value.join(", ") : value as string);
            }
        }

        const url = `http://localhost:3001/api/auth/session`;
        const request = new Request(url, {
            headers,
            method: "GET",
        });

        const response = await Auth(request, authConfig);
        if (!response.ok) return null;

        const data = await response.json();
        return Object.keys(data).length > 0 ? data : null;
    } catch (error) {
        console.error("Error getting session:", error);
        return null;
    }
}

export async function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const session = await getSession(req);

        if (!session || !session.user) {
            res.status(401).json({
                error: 'Unauthorized',
                message: 'You must be logged in to access this resource',
            });
            return;
        }

        // Attach user to request
        (req as AuthenticatedRequest).user = {
            id: session.user.id as string,
            email: session.user.email as string,
            name: session.user.name as string | undefined,
        };

        next();
    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Authentication failed',
        });
    }
}

export function optionalAuth(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    getSession(req)
        .then((session) => {
            if (session?.user) {
                (req as AuthenticatedRequest).user = {
                    id: session.user.id as string,
                    email: session.user.email as string,
                    name: session.user.name as string | undefined,
                };
            }
            next();
        })
        .catch((error) => {
            console.error('Optional auth error:', error);
            next();
        });
}
