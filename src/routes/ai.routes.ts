import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validation.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';
import { aiLimiter } from '../middleware/rateLimit.middleware.js';
import {
    aiReviewSchema,
    aiImproveSchema,
    aiSummarizeSchema,
} from '../validators/documents.validators.js';
import {
    reviewDocument,
    improveText,
    summarizeDocument,
    expandText,
} from '../controllers/ai.controller.js';

const router = Router();

// All routes require authentication and have stricter rate limiting
router.use(requireAuth);
router.use(aiLimiter);

/**
 * @route   POST /api/ai/review
 * @desc    Review document and get AI suggestions
 * @access  Private (Rate limited)
 */
router.post(
    '/review',
    validateBody(aiReviewSchema),
    asyncHandler(reviewDocument)
);

/**
 * @route   POST /api/ai/improve
 * @desc    Improve specific text with AI
 * @access  Private (Rate limited)
 */
router.post(
    '/improve',
    validateBody(aiImproveSchema),
    asyncHandler(improveText)
);

/**
 * @route   POST /api/ai/summarize
 * @desc    Summarize document content
 * @access  Private (Rate limited)
 */
router.post(
    '/summarize',
    validateBody(aiSummarizeSchema),
    asyncHandler(summarizeDocument)
);

/**
 * @route   POST /api/ai/expand
 * @desc    Expand on a topic
 * @access  Private (Rate limited)
 */
router.post(
    '/expand',
    validateBody(aiReviewSchema),
    asyncHandler(expandText)
);

export default router;
