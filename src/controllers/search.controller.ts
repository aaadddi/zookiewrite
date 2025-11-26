import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { documents, pages } from '../db/schema.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { like, or, eq, and } from 'drizzle-orm';

/**
 * Search across all user's documents
 * GET /api/search?query=...
 */
export async function searchDocuments(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    const userId = authReq.user!.id;
    const { query, limit } = req.query as any;

    // Search in document titles and page content
    const results = await db
        .select({
            document: documents,
            page: pages,
        })
        .from(documents)
        .leftJoin(pages, eq(pages.documentId, documents.id))
        .where(
            and(
                eq(documents.userId, userId),
                or(
                    like(documents.title, `%${query}%`),
                    like(pages.content, `%${query}%`)
                )
            )
        )
        .limit(limit);

    // Group results by document
    const grouped = results.reduce((acc: any, row) => {
        const docId = row.document.id;
        if (!acc[docId]) {
            acc[docId] = {
                document: row.document,
                matchingPages: [],
            };
        }
        if (row.page) {
            acc[docId].matchingPages.push(row.page);
        }
        return acc;
    }, {});

    res.json({
        success: true,
        data: Object.values(grouped),
        query,
    });
}
