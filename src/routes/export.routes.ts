import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateParams } from '../middleware/validation.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';
import { exportLimiter } from '../middleware/rateLimit.middleware.js';
import { documentIdSchema } from '../validators/documents.validators.js';
import {
    exportHTML,
    exportMarkdown,
    exportPDF,
    exportDOCX,
} from '../controllers/export.controller.js';

const router = Router();

// All routes require authentication and have rate limiting
router.use(requireAuth);
router.use(exportLimiter);

/**
 * @route   GET /api/documents/:id/export/html
 * @desc    Export document as HTML
 * @access  Private (Rate limited)
 */
router.get(
    '/:id/export/html',
    validateParams(documentIdSchema),
    asyncHandler(exportHTML)
);

/**
 * @route   GET /api/documents/:id/export/markdown
 * @desc    Export document as Markdown
 * @access  Private (Rate limited)
 */
router.get(
    '/:id/export/markdown',
    validateParams(documentIdSchema),
    asyncHandler(exportMarkdown)
);

/**
 * @route   GET /api/documents/:id/export/pdf
 * @desc    Export document as PDF
 * @access  Private (Rate limited)
 */
router.get(
    '/:id/export/pdf',
    validateParams(documentIdSchema),
    asyncHandler(exportPDF)
);

/**
 * @route   GET /api/documents/:id/export/docx
 * @desc    Export document as DOCX
 * @access  Private (Rate limited)
 */
router.get(
    '/:id/export/docx',
    validateParams(documentIdSchema),
    asyncHandler(exportDOCX)
);

export default router;
