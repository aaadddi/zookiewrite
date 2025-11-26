import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { documents, pages } from '../db/schema.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { NotFoundError, ForbiddenError, ErrorCodes } from '../types/errors.types.js';
import { eq, and, asc } from 'drizzle-orm';

/**
 * List available templates
 * GET /api/templates
 */
export async function listTemplates(req: Request, res: Response): Promise<void> {
    const templates = await db
        .select()
        .from(documents)
        .where(eq(documents.isTemplate, true));

    res.json({
        success: true,
        data: templates,
    });
}

/**
 * Create template from document
 * POST /api/templates
 */
export async function createTemplate(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { documentId } = req.body;

    // Get document
    const [document] = await db
        .select()
        .from(documents)
        .where(eq(documents.id, documentId))
        .limit(1);

    if (!document) {
        throw new NotFoundError('Document not found', ErrorCodes.DOCUMENT_NOT_FOUND);
    }

    if (document.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Mark as template
    const [template] = await db
        .update(documents)
        .set({ isTemplate: true })
        .where(eq(documents.id, documentId))
        .returning();

    res.json({
        success: true,
        data: template,
        message: 'Template created successfully',
    });
}

/**
 * Create document from template
 * POST /api/templates/:id/use
 */
export async function useTemplate(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { id } = req.params;

    // Get template
    const [template] = await db
        .select()
        .from(documents)
        .where(and(eq(documents.id, id), eq(documents.isTemplate, true)))
        .limit(1);

    if (!template) {
        throw new NotFoundError('Template not found');
    }

    // Get template pages
    const templatePages = await db
        .select()
        .from(pages)
        .where(eq(pages.documentId, id))
        .orderBy(asc(pages.order));

    // Create new document
    const [newDoc] = await db
        .insert(documents)
        .values({
            userId,
            title: template.title,
            context: template.context,
            isTemplate: false,
        })
        .returning();

    // Create pages
    const newPages = await Promise.all(
        templatePages.map((page) =>
            db
                .insert(pages)
                .values({
                    documentId: newDoc.id,
                    content: page.content,
                    order: page.order,
                })
                .returning()
        )
    );

    res.status(201).json({
        success: true,
        data: {
            ...newDoc,
            pages: newPages.map(([page]) => page),
        },
    });
}

/**
 * Delete template
 * DELETE /api/templates/:id
 */
export async function deleteTemplate(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { id } = req.params;

    // Check ownership
    const [template] = await db
        .select()
        .from(documents)
        .where(eq(documents.id, id))
        .limit(1);

    if (!template) {
        throw new NotFoundError('Template not found');
    }

    if (template.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Delete template
    await db.delete(documents).where(eq(documents.id, id));

    res.json({
        success: true,
        message: 'Template deleted successfully',
    });
}
