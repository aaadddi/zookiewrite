import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateParams, validateBody } from '../middleware/validation.middleware.js';
import { asyncHandler } from '../middleware/error.middleware.js';
import { documentIdSchema } from '../validators/documents.validators.js';
import {
    listTemplates,
    createTemplate,
    useTemplate,
    deleteTemplate,
} from '../controllers/templates.controller.js';
import { z } from 'zod';

const router = Router();

// All routes require authentication
router.use(requireAuth);

const createTemplateSchema = z.object({
    documentId: z.string().uuid(),
});

/**
 * @route   GET /api/templates
 * @desc    List available templates
 * @access  Private
 */
router.get(
    '/',
    asyncHandler(listTemplates)
);

/**
 * @route   POST /api/templates
 * @desc    Create template from document
 * @access  Private
 */
router.post(
    '/',
    validateBody(createTemplateSchema),
    asyncHandler(createTemplate)
);

/**
 * @route   POST /api/templates/:id/use
 * @desc    Create document from template
 * @access  Private
 */
router.post(
    '/:id/use',
    validateParams(documentIdSchema),
    asyncHandler(useTemplate)
);

/**
 * @route   DELETE /api/templates/:id
 * @desc    Delete template
 * @access  Private
 */
router.delete(
    '/:id',
    validateParams(documentIdSchema),
    asyncHandler(deleteTemplate)
);

export default router;
