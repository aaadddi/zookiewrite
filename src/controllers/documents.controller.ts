import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { documents, pages } from '../db/schema.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { NotFoundError, ForbiddenError, ErrorCodes } from '../types/errors.types.js';
import { eq, and, desc, asc, like, or } from 'drizzle-orm';

/**
 * Create a new document
 * POST /api/documents
 */
export async function createDocument(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { title, context, isTemplate } = req.body;

    // Create document
    const [document] = await db
        .insert(documents)
        .values({
            userId,
            title: title || 'Untitled Document',
            context,
            isTemplate: isTemplate || false,
        })
        .returning();

    // Create first page
    const [firstPage] = await db
        .insert(pages)
        .values({
            documentId: document.id,
            content: '<h1>Untitled</h1><p>Start typing here...</p>',
            order: 0,
        })
        .returning();

    res.status(201).json({
        success: true,
        data: {
            ...document,
            pages: [firstPage],
        },
    });
}

/**
 * List user's documents with pagination and filtering
 * GET /api/documents
 */
export async function listDocuments(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;

    const { page, limit, search, isTemplate, sortBy, sortOrder } = req.query as any;

    const offset = (page - 1) * limit;

    // Build query conditions
    const conditions = [eq(documents.userId, userId)];

    if (search) {
        conditions.push(like(documents.title, `%${search}%`));
    }

    if (isTemplate !== undefined) {
        conditions.push(eq(documents.isTemplate, isTemplate));
    }

    // Get total count
    const totalResult = await db
        .select({ count: documents.id })
        .from(documents)
        .where(and(...conditions));

    const total = totalResult.length;

    // Get documents
    const orderColumn = sortBy === 'title' ? documents.title :
        sortBy === 'createdAt' ? documents.createdAt :
            documents.updatedAt;

    const orderFn = sortOrder === 'asc' ? asc : desc;

    const docs = await db
        .select()
        .from(documents)
        .where(and(...conditions))
        .orderBy(orderFn(orderColumn))
        .limit(limit)
        .offset(offset);

    res.json({
        success: true,
        data: docs,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    });
}

/**
 * Get a single document with all pages
 * GET /api/documents/:id
 */
export async function getDocument(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { id } = req.params;

    // Get document
    const [document] = await db
        .select()
        .from(documents)
        .where(eq(documents.id, id))
        .limit(1);

    if (!document) {
        throw new NotFoundError('Document not found', ErrorCodes.DOCUMENT_NOT_FOUND);
    }

    // Check ownership
    if (document.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Get pages
    const documentPages = await db
        .select()
        .from(pages)
        .where(eq(pages.documentId, id))
        .orderBy(asc(pages.order));

    res.json({
        success: true,
        data: {
            ...document,
            pages: documentPages,
        },
    });
}

/**
 * Update document metadata (title, context)
 * PUT /api/documents/:id
 */
export async function updateDocument(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { id } = req.params;
    const { title, context } = req.body;

    // Check ownership
    const [existing] = await db
        .select()
        .from(documents)
        .where(eq(documents.id, id))
        .limit(1);

    if (!existing) {
        throw new NotFoundError('Document not found', ErrorCodes.DOCUMENT_NOT_FOUND);
    }

    if (existing.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Update document
    const [updated] = await db
        .update(documents)
        .set({
            title,
            context,
            updatedAt: new Date(),
        })
        .where(eq(documents.id, id))
        .returning();

    res.json({
        success: true,
        data: updated,
    });
}

/**
 * Delete a document
 * DELETE /api/documents/:id
 */
export async function deleteDocument(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { id } = req.params;

    // Check ownership
    const [existing] = await db
        .select()
        .from(documents)
        .where(eq(documents.id, id))
        .limit(1);

    if (!existing) {
        throw new NotFoundError('Document not found', ErrorCodes.DOCUMENT_NOT_FOUND);
    }

    if (existing.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Delete document (pages will cascade delete)
    await db.delete(documents).where(eq(documents.id, id));

    res.json({
        success: true,
        message: 'Document deleted successfully',
    });
}

/**
 * Duplicate a document
 * POST /api/documents/:id/duplicate
 */
export async function duplicateDocument(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { id } = req.params;

    // Get original document
    const [original] = await db
        .select()
        .from(documents)
        .where(eq(documents.id, id))
        .limit(1);

    if (!original) {
        throw new NotFoundError('Document not found', ErrorCodes.DOCUMENT_NOT_FOUND);
    }

    if (original.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Get original pages
    const originalPages = await db
        .select()
        .from(pages)
        .where(eq(pages.documentId, id))
        .orderBy(asc(pages.order));

    // Create new document
    const [newDoc] = await db
        .insert(documents)
        .values({
            userId,
            title: `${original.title} (Copy)`,
            context: original.context,
            isTemplate: false,
        })
        .returning();

    // Create new pages
    const newPages = await Promise.all(
        originalPages.map((page) =>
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
