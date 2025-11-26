import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { documents, pages } from '../db/schema.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { NotFoundError, ForbiddenError, ServiceError, ErrorCodes } from '../types/errors.types.js';
import { eq, asc } from 'drizzle-orm';

/**
 * Export document as HTML
 * GET /api/documents/:id/export/html
 */
export async function exportHTML(req: Request, res: Response): Promise<void> {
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

    if (document.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Get pages
    const documentPages = await db
        .select()
        .from(pages)
        .where(eq(pages.documentId, id))
        .orderBy(asc(pages.order));

    // Generate HTML
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${document.title}</title>
    <style>
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            line-height: 1.6;
        }
        .page {
            margin-bottom: 40px;
            page-break-after: always;
        }
    </style>
</head>
<body>
    ${documentPages.map(page => `<div class="page">${page.content}</div>`).join('\n')}
</body>
</html>
  `.trim();

    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="${document.title}.html"`);
    res.send(html);
}

/**
 * Export document as Markdown
 * GET /api/documents/:id/export/markdown
 */
export async function exportMarkdown(req: Request, res: Response): Promise<void> {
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

    if (document.userId !== userId) {
        throw new ForbiddenError('Access denied', ErrorCodes.DOCUMENT_ACCESS_DENIED);
    }

    // Get pages
    const documentPages = await db
        .select()
        .from(pages)
        .where(eq(pages.documentId, id))
        .orderBy(asc(pages.order));

    // Convert HTML to Markdown (simple conversion)
    const markdown = documentPages
        .map((page) => {
            let md = page.content;
            // Simple HTML to Markdown conversion
            md = md.replace(/<h1>(.*?)<\/h1>/g, '# $1\n');
            md = md.replace(/<h2>(.*?)<\/h2>/g, '## $1\n');
            md = md.replace(/<h3>(.*?)<\/h3>/g, '### $1\n');
            md = md.replace(/<p>(.*?)<\/p>/g, '$1\n\n');
            md = md.replace(/<br\s*\/?>/g, '\n');
            md = md.replace(/<strong>(.*?)<\/strong>/g, '**$1**');
            md = md.replace(/<em>(.*?)<\/em>/g, '*$1*');
            md = md.replace(/<[^>]+>/g, ''); // Remove remaining HTML tags
            return md;
        })
        .join('\n\n---\n\n');

    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="${document.title}.md"`);
    res.send(`# ${document.title}\n\n${markdown}`);
}

/**
 * Export document as PDF
 * GET /api/documents/:id/export/pdf
 * Note: Requires puppeteer or similar library for PDF generation
 */
export async function exportPDF(req: Request, res: Response): Promise<void> {
    throw new ServiceError(
        'PDF export not yet implemented. Install puppeteer and implement PDF generation.',
        ErrorCodes.EXPORT_FAILED
    );
}

/**
 * Export document as DOCX
 * GET /api/documents/:id/export/docx
 * Note: Requires docx library for DOCX generation
 */
export async function exportDOCX(req: Request, res: Response): Promise<void> {
    throw new ServiceError(
        'DOCX export not yet implemented. Install docx library and implement DOCX generation.',
        ErrorCodes.EXPORT_FAILED
    );
}
