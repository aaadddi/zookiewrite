import { Router, Request, Response } from 'express';
import { db } from '../db/index.js';

const router = Router();

// Health check endpoint
router.get('/', (req: Request, res: Response) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

// Database health check
router.get('/db', async (req: Request, res: Response) => {
    try {
        // Simple query to test database connection
        await db.execute('SELECT 1');

        res.json({
            status: 'ok',
            database: 'connected',
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        res.status(503).json({
            status: 'error',
            database: 'disconnected',
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
        });
    }
});

export default router;
