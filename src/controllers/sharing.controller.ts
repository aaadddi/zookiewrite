import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { documents, sharedDocuments, users } from '../db/schema.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { NotFoundError, ForbiddenError, ValidationError, ErrorCodes } from '../types/errors.types.js';
import { eq, and } from 'drizzle-orm';

/**
 * Share a document with another user
 * POST /api/documents/:id/share
 */
export async function shareDocument(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { id } = req.params;
    const { email, permission } = req.body;

    // Check document ownership
    const [document] = await db
        .select()
        .from(documents)
        .where(eq(documents.id, id))
        .limit(1);

    if (!document) {
        throw new NotFoundError('Document not found', ErrorCodes.DOCUMENT_NOT_FOUND);
    }

    if (document.userId !== userId) {
        throw new ForbiddenError('Only document owner can share', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Find user to share with
    const [targetUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

    if (!targetUser) {
        throw new NotFoundError('User not found with that email');
    }

    // Don't allow sharing with self
    if (targetUser.id === userId) {
        throw new ValidationError('Cannot share document with yourself');
    }

    // Check if already shared
    const [existing] = await db
        .select()
        .from(sharedDocuments)
        .where(
            and(
                eq(sharedDocuments.documentId, id),
                eq(sharedDocuments.sharedWithUserId, targetUser.id)
            )
        )
        .limit(1);

    if (existing) {
        // Update permission if already shared
        const [updated] = await db
            .update(sharedDocuments)
            .set({ permission })
            .where(eq(sharedDocuments.id, existing.id))
            .returning();

        res.json({
            success: true,
            data: updated,
            message: 'Share permission updated',
        });
        return;
    }

    // Create new share
    const [share] = await db
        .insert(sharedDocuments)
        .values({
            documentId: id,
            sharedWithUserId: targetUser.id,
            permission,
        })
        .returning();

    res.status(201).json({
        success: true,
        data: share,
        message: 'Document shared successfully',
    });
}

/**
 * List who document is shared with
 * GET /api/documents/:id/shares
 */
export async function listShares(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { id } = req.params;

    // Check document ownership
    const [document] = await db
        .select()
        .from(documents)
        .where(eq(documents.id, id))
        .limit(1);

    if (!document) {
        throw new NotFoundError('Document not found', ErrorCodes.DOCUMENT_NOT_FOUND);
    }

    if (document.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Get shares with user details
    const shares = await db
        .select({
            id: sharedDocuments.id,
            permission: sharedDocuments.permission,
            sharedAt: sharedDocuments.sharedAt,
            user: {
                id: users.id,
                name: users.name,
                email: users.email,
            },
        })
        .from(sharedDocuments)
        .leftJoin(users, eq(sharedDocuments.sharedWithUserId, users.id))
        .where(eq(sharedDocuments.documentId, id));

    res.json({
        success: true,
        data: shares,
    });
}

/**
 * Revoke document access
 * DELETE /api/documents/:documentId/share/:shareId
 */
export async function revokeAccess(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { documentId, shareId } = req.params;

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
        throw new ForbiddenError('Only document owner can revoke access', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Delete share
    await db.delete(sharedDocuments).where(eq(sharedDocuments.id, shareId));

    res.json({
        success: true,
        message: 'Access revoked successfully',
    });
}

/**
 * List documents shared with me
 * GET /api/shared
 */
export async function listSharedWithMe(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;

    // Get documents shared with this user
    const shared = await db
        .select({
            share: sharedDocuments,
            document: documents,
            owner: {
                id: users.id,
                name: users.name,
                email: users.email,
            },
        })
        .from(sharedDocuments)
        .leftJoin(documents, eq(sharedDocuments.documentId, documents.id))
        .leftJoin(users, eq(documents.userId, users.id))
        .where(eq(sharedDocuments.sharedWithUserId, userId));

    res.json({
        success: true,
        data: shared,
    });
}
