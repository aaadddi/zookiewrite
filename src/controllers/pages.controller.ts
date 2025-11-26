import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { documents, pages } from '../db/schema.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { NotFoundError, ForbiddenError, ErrorCodes } from '../types/errors.types.js';
import { eq, and, asc } from 'drizzle-orm';

/**
 * Add a new page to a document
 * POST /api/documents/:documentId/pages
 */
export async function createPage(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { documentId } = req.params;
    const { content, order } = req.body;

    // Check document ownership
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

    // Get current max order if order not specified
    let pageOrder = order;
    if (pageOrder === undefined) {
        const existingPages = await db
            .select()
            .from(pages)
            .where(eq(pages.documentId, documentId))
            .orderBy(asc(pages.order));

        pageOrder = existingPages.length;
    }

    // Create page
    const [newPage] = await db
        .insert(pages)
        .values({
            documentId,
            content: content || '<h1>Untitled</h1><p>Start typing here...</p>',
            order: pageOrder,
        })
        .returning();

    // Update document timestamp
    await db
        .update(documents)
        .set({ updatedAt: new Date() })
        .where(eq(documents.id, documentId));

    res.status(201).json({
        success: true,
        data: newPage,
    });
}

/**
 * Update page content
 * PUT /api/documents/:documentId/pages/:pageId
 */
export async function updatePage(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { documentId, pageId } = req.params;
    const { content } = req.body;

    // Check document ownership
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

    // Check page exists
    const [page] = await db
        .select()
        .from(pages)
        .where(and(eq(pages.id, pageId), eq(pages.documentId, documentId)))
        .limit(1);

    if (!page) {
        throw new NotFoundError('Page not found', ErrorCodes.PAGE_NOT_FOUND);
    }

    // Update page
    const [updated] = await db
        .update(pages)
        .set({
            content,
            updatedAt: new Date(),
        })
        .where(eq(pages.id, pageId))
        .returning();

    // Update document timestamp
    await db
        .update(documents)
        .set({ updatedAt: new Date() })
        .where(eq(documents.id, documentId));

    res.json({
        success: true,
        data: updated,
    });
}

/**
 * Delete a page
 * DELETE /api/documents/:documentId/pages/:pageId
 */
export async function deletePage(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { documentId, pageId } = req.params;

    // Check document ownership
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

    // Check page exists
    const [page] = await db
        .select()
        .from(pages)
        .where(and(eq(pages.id, pageId), eq(pages.documentId, documentId)))
        .limit(1);

    if (!page) {
        throw new NotFoundError('Page not found', ErrorCodes.PAGE_NOT_FOUND);
    }

    // Delete page
    await db.delete(pages).where(eq(pages.id, pageId));

    // Reorder remaining pages
    const remainingPages = await db
        .select()
        .from(pages)
        .where(eq(pages.documentId, documentId))
        .orderBy(asc(pages.order));

    for (let i = 0; i < remainingPages.length; i++) {
        await db
            .update(pages)
            .set({ order: i })
            .where(eq(pages.id, remainingPages[i].id));
    }

    // Update document timestamp
    await db
        .update(documents)
        .set({ updatedAt: new Date() })
        .where(eq(documents.id, documentId));

    res.json({
        success: true,
        message: 'Page deleted successfully',
    });
}

/**
 * Reorder pages
 * PUT /api/documents/:documentId/pages/reorder
 */
export async function reorderPages(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { documentId } = req.params;
    const { pages: pageOrders } = req.body;

    // Check document ownership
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

    // Update page orders
    for (const pageOrder of pageOrders) {
        await db
            .update(pages)
            .set({ order: pageOrder.order })
            .where(and(eq(pages.id, pageOrder.id), eq(pages.documentId, documentId)));
    }

    // Update document timestamp
    await db
        .update(documents)
        .set({ updatedAt: new Date() })
        .where(eq(documents.id, documentId));

    // Get updated pages
    const updatedPages = await db
        .select()
        .from(pages)
        .where(eq(pages.documentId, documentId))
        .orderBy(asc(pages.order));

    res.json({
        success: true,
        data: updatedPages,
    });
}
