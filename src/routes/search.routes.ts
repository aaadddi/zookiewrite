import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateQuery } from '../middleware/validation.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';
import { searchSchema } from '../validators/documents.validators.js';
import { searchDocuments } from '../controllers/search.controller.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

/**
 * @route   GET /api/search
 * @desc    Search across all documents
 * @access  Private
 */
router.get(
    '/',
    validateQuery(searchSchema),
    asyncHandler(searchDocuments)
);

export default router;
