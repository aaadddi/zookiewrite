import { pgTable, text, timestamp, uuid, integer, boolean, primaryKey } from 'drizzle-orm/pg-core';

// Users table
export const users = pgTable('users', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name'),
    email: text('email').notNull().unique(),
    emailVerified: timestamp('email_verified', { mode: 'date' }),
    image: text('image'),
    passwordHash: text('password_hash'), // For email/password authentication
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
});

// Auth.js Accounts table (for OAuth providers)
export const accounts = pgTable('accounts', {
    userId: uuid('user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('provider_account_id').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
}, (account) => ({
    compoundKey: primaryKey({
        columns: [account.provider, account.providerAccountId],
    }),
}));

// Auth.js Sessions table
export const sessions = pgTable('sessions', {
    sessionToken: text('session_token').notNull().primaryKey(),
    userId: uuid('user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    expires: timestamp('expires', { mode: 'date' }).notNull(),
});

// Auth.js Verification tokens table (for magic links, email verification)
export const verificationTokens = pgTable('verification_tokens', {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: timestamp('expires', { mode: 'date' }).notNull(),
}, (vt) => ({
    compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
}));

// Type exports for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type VerificationToken = typeof verificationTokens.$inferSelect;

// Documents table
export const documents = pgTable('documents', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull().default('Untitled Document'),
    context: text('context'), // AI context for the document
    isTemplate: boolean('is_template').notNull().default(false),
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
});

// Pages table (linked to documents)
export const pages = pgTable('pages', {
    id: uuid('id').defaultRandom().primaryKey(),
    documentId: uuid('document_id')
        .notNull()
        .references(() => documents.id, { onDelete: 'cascade' }),
    content: text('content').notNull().default('<h1>Untitled</h1><p>Start typing here...</p>'),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
});

// Shared documents table (for collaboration)
export const sharedDocuments = pgTable('shared_documents', {
    id: uuid('id').defaultRandom().primaryKey(),
    documentId: uuid('document_id')
        .notNull()
        .references(() => documents.id, { onDelete: 'cascade' }),
    sharedWithUserId: uuid('shared_with_user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    permission: text('permission', { enum: ['view', 'edit'] }).notNull().default('view'),
    sharedAt: timestamp('shared_at', { mode: 'date' }).defaultNow().notNull(),
});

// Type exports for new tables
export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;
export type Page = typeof pages.$inferSelect;
export type NewPage = typeof pages.$inferInsert;
export type SharedDocument = typeof sharedDocuments.$inferSelect;
export type NewSharedDocument = typeof sharedDocuments.$inferInsert;
