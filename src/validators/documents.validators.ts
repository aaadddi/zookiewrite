import { z } from 'zod';

// Document validation schemas
export const createDocumentSchema = z.object({
    title: z.string().min(1).max(255).optional().default('Untitled Document'),
    context: z.string().max(1000).optional(),
    isTemplate: z.boolean().optional().default(false),
});

export const updateDocumentSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    context: z.string().max(1000).optional(),
});

export const documentIdSchema = z.object({
    id: z.string().uuid(),
});

export const listDocumentsSchema = z.object({
    page: z.string().transform(Number).pipe(z.number().int().positive()).optional().default('1'),
    limit: z.string().transform(Number).pipe(z.number().int().positive().max(100)).optional().default('20'),
    search: z.string().optional(),
    isTemplate: z.string().transform(val => val === 'true').optional(),
    sortBy: z.enum(['createdAt', 'updatedAt', 'title']).optional().default('updatedAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Page validation schemas
export const createPageSchema = z.object({
    content: z.string().optional().default('<h1>Untitled</h1><p>Start typing here...</p>'),
    order: z.number().int().nonnegative().optional(),
});

export const updatePageSchema = z.object({
    content: z.string().min(1),
});

export const pageIdSchema = z.object({
    documentId: z.string().uuid(),
    pageId: z.string().uuid(),
});

export const reorderPagesSchema = z.object({
    pages: z.array(z.object({
        id: z.string().uuid(),
        order: z.number().int().nonnegative(),
    })),
});

// Sharing validation schemas
export const shareDocumentSchema = z.object({
    email: z.string().email(),
    permission: z.enum(['view', 'edit']).default('view'),
});

export const shareIdSchema = z.object({
    documentId: z.string().uuid(),
    shareId: z.string().uuid(),
});

// AI validation schemas
export const aiReviewSchema = z.object({
    content: z.string().min(10).max(50000),
    context: z.string().max(1000).optional(),
});

export const aiImproveSchema = z.object({
    text: z.string().min(1).max(5000),
    instruction: z.string().max(500).optional(),
});

export const aiSummarizeSchema = z.object({
    content: z.string().min(10).max(50000),
    maxLength: z.number().int().positive().max(1000).optional().default(200),
});

// Export validation schemas
export const exportFormatSchema = z.object({
    documentId: z.string().uuid(),
    format: z.enum(['pdf', 'docx', 'html', 'markdown']),
});

// Search validation schemas
export const searchSchema = z.object({
    query: z.string().min(1).max(200),
    limit: z.string().transform(Number).pipe(z.number().int().positive().max(50)).optional().default('10'),
});
