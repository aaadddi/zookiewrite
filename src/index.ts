import 'dotenv/config';
import express, { Express, Request as ExpressRequest, Response as ExpressResponse } from 'express';
import cors from 'cors';
import { authConfig } from './config/auth.config.js';
import { testConnection, closeConnection } from './db/index.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { requestLogger } from './middleware/logging.middleware.js';
import { generalLimiter } from './middleware/rateLimit.middleware.js';
import { Auth } from '@auth/core';

// Route imports
import healthRoutes from './routes/health.routes.js';
import userRoutes from './routes/user.routes.js';
import authRoutes from './routes/auth.routes.js';
import documentsRoutes from './routes/documents.routes.js';
import pagesRoutes from './routes/pages.routes.js';
import aiRoutes from './routes/ai.routes.js';
import sharingRoutes from './routes/sharing.routes.js';
import searchRoutes from './routes/search.routes.js';
import templatesRoutes from './routes/templates.routes.js';
import exportRoutes from './routes/export.routes.js';

// Load environment variables

const app: Express = express();
const PORT = process.env.PORT || 3001;

console.log('🔍 Environment Check:');
console.log('   - GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? '✅ Loaded' : '❌ Missing');
console.log('   - AUTH_SECRET:', process.env.AUTH_SECRET ? '✅ Loaded' : '❌ Missing');
console.log('   - FRONTEND_URL:', process.env.FRONTEND_URL);
console.log('   - AUTH_URL:', process.env.AUTH_URL);

// Middleware
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
console.log('🔧 CORS Origin configured as:', frontendUrl);

app.use(cors({
    origin: frontendUrl,
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use(requestLogger);

// Rate limiting
// Rate limiting
app.use('/api/', generalLimiter);

// Helper to convert Express headers to Fetch API HeadersInit
function getHeaders(headers: any): HeadersInit {
    const newHeaders: HeadersInit = [];
    for (const [key, value] of Object.entries(headers)) {
        if (typeof value === 'string') {
            newHeaders.push([key, value]);
        } else if (Array.isArray(value)) {
            value.forEach(v => newHeaders.push([key, v]));
        }
    }
    return newHeaders;
}

app.all("/api/auth/*", async (req, res) => {

    const request = new Request(`http://localhost:3001${req.originalUrl}`, {
        method: req.method,
        headers: getHeaders(req.headers),
        body: req.method === "POST" ? req.body : undefined,
    });

    const response = await Auth(request, authConfig);

    response.headers.forEach((v, k) => res.setHeader(k, v));
    res.status(response.status).send(await response.text());
});

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/user', userRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/documents/:documentId/pages', pagesRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/sharing', sharingRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api', exportRoutes);

// Root endpoint
app.get('/', (req: ExpressRequest, res: ExpressResponse) => {
    res.json({
        message: 'JookieWrite API Server',
        version: '1.0.0',
        endpoints: {
            health: '/api/health',
            auth: '/api/auth/*',
            user: '/api/user',
        },
    });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
async function startServer() {
    try {
        // Test database connection
        const dbConnected = await testConnection();

        if (!dbConnected) {
            console.error('Failed to connect to database. Please check your DATABASE_URL');
            process.exit(1);
        }

        app.listen(PORT, () => {
            console.log(`\n🚀 Server running on http://localhost:${PORT}`);
            console.log(`📚 API Documentation: http://localhost:${PORT}/api`);
            console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth/*`);
            console.log(`❤️  Health check: http://localhost:${PORT}/api/health\n`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down gracefully...');
    await closeConnection();
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('\nSIGINT received, shutting down gracefully...');
    await closeConnection();
    process.exit(0);
});

// Start the server
startServer();
