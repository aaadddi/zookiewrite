import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validation.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';
import {
    createDocumentSchema,
    updateDocumentSchema,
    documentIdSchema,
    listDocumentsSchema,
} from '../validators/documents.validators.js';
import {
    createDocument,
    listDocuments,
    getDocument,
    updateDocument,
    deleteDocument,
    duplicateDocument,
} from '../controllers/documents.controller.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

/**
 * @route   POST /api/documents
 * @desc    Create a new document
 * @access  Private
 */
router.post(
    '/',
    validateBody(createDocumentSchema),
    asyncHandler(createDocument)
);

/**
 * @route   GET /api/documents
 * @desc    List user's documents with pagination and filtering
 * @access  Private
 */
router.get(
    '/',
    validateQuery(listDocumentsSchema),
    asyncHandler(listDocuments)
);

/**
 * @route   GET /api/documents/:id
 * @desc    Get a single document with all pages
 * @access  Private
 */
router.get(
    '/:id',
    validateParams(documentIdSchema),
    asyncHandler(getDocument)
);

/**
 * @route   PUT /api/documents/:id
 * @desc    Update document metadata
 * @access  Private
 */
router.put(
    '/:id',
    validateParams(documentIdSchema),
    validateBody(updateDocumentSchema),
    asyncHandler(updateDocument)
);

/**
 * @route   DELETE /api/documents/:id
 * @desc    Delete a document
 * @access  Private
 */
router.delete(
    '/:id',
    validateParams(documentIdSchema),
    asyncHandler(deleteDocument)
);

/**
 * @route   POST /api/documents/:id/duplicate
 * @desc    Duplicate a document
 * @access  Private
 */
router.post(
    '/:id/duplicate',
    validateParams(documentIdSchema),
    asyncHandler(duplicateDocument)
);

export default router;
