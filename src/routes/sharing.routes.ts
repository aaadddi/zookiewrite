import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody, validateParams } from '../middleware/validation.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';
import {
    shareDocumentSchema,
    shareIdSchema,
    documentIdSchema,
} from '../validators/documents.validators.js';
import {
    shareDocument,
    listShares,
    revokeAccess,
    listSharedWithMe,
} from '../controllers/sharing.controller.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

/**
 * @route   GET /api/shared
 * @desc    List documents shared with me
 * @access  Private
 */
router.get(
    '/',
    asyncHandler(listSharedWithMe)
);

/**
 * @route   POST /api/documents/:id/share
 * @desc    Share a document with another user
 * @access  Private (Owner only)
 */
router.post(
    '/:id/share',
    validateParams(documentIdSchema),
    validateBody(shareDocumentSchema),
    asyncHandler(shareDocument)
);

/**
 * @route   GET /api/documents/:id/shares
 * @desc    List who document is shared with
 * @access  Private (Owner only)
 */
router.get(
    '/:id/shares',
    validateParams(documentIdSchema),
    asyncHandler(listShares)
);

/**
 * @route   DELETE /api/documents/:documentId/share/:shareId
 * @desc    Revoke document access
 * @access  Private (Owner only)
 */
router.delete(
    '/:documentId/share/:shareId',
    validateParams(shareIdSchema),
    asyncHandler(revokeAccess)
);

export default router;
