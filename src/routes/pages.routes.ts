import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody, validateParams } from '../middleware/validation.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';
import {
    createPageSchema,
    updatePageSchema,
    pageIdSchema,
    reorderPagesSchema,
    documentIdSchema,
} from '../validators/documents.validators.js';
import {
    createPage,
    updatePage,
    deletePage,
    reorderPages,
} from '../controllers/pages.controller.js';

const router = Router({ mergeParams: true });

// All routes require authentication
router.use(requireAuth);

/**
 * @route   POST /api/documents/:documentId/pages
 * @desc    Add a new page to a document
 * @access  Private
 */
router.post(
    '/',
    validateParams(documentIdSchema),
    validateBody(createPageSchema),
    asyncHandler(createPage)
);

/**
 * @route   PUT /api/documents/:documentId/pages/:pageId
 * @desc    Update page content
 * @access  Private
 */
router.put(
    '/:pageId',
    validateParams(pageIdSchema),
    validateBody(updatePageSchema),
    asyncHandler(updatePage)
);

/**
 * @route   DELETE /api/documents/:documentId/pages/:pageId
 * @desc    Delete a page
 * @access  Private
 */
router.delete(
    '/:pageId',
    validateParams(pageIdSchema),
    asyncHandler(deletePage)
);

/**
 * @route   PUT /api/documents/:documentId/pages/reorder
 * @desc    Reorder pages in a document
 * @access  Private
 */
router.put(
    '/reorder',
    validateParams(documentIdSchema),
    validateBody(reorderPagesSchema),
    asyncHandler(reorderPages)
);

export default router;
