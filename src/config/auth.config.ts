import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { db } from '../db/index.js';
import Google from '@auth/core/providers/google';
import GitHub from '@auth/core/providers/github';
import Credentials from '@auth/core/providers/credentials';
import type { AuthConfig } from '@auth/core';

export const authConfig: AuthConfig = {
    // adapter: DrizzleAdapter(db), // Temporarily disabled for debugging
    providers: [
        (() => {
            const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
            const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
            console.log('🔑 Auth Config Check:');
            console.log('   - Google ID:', clientId ? `Present (${clientId.length} chars, starts with ${clientId.substring(0, 5)}...)` : 'Missing');
            console.log('   - Google Secret:', clientSecret ? `Present (${clientSecret.length} chars)` : 'Missing');
            console.log('   - Auth Secret:', process.env.AUTH_SECRET ? 'Present' : 'Missing');

            return Google({
                clientId: clientId,
                clientSecret: clientSecret,
            });
        })(),
        GitHub({
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
        }),
        Credentials({
            name: 'Credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },
            async authorize(credentials) {
                // TODO: Implement password verification logic
                // This is a placeholder - you should implement proper password hashing
                // and verification using bcrypt or similar
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                // For now, return a mock user
                // In production, verify credentials against database
                return {
                    id: '1',
                    email: credentials.email as string,
                    name: 'User',
                };
            },
        }),
    ],
    session: {
        strategy: 'jwt',
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    callbacks: {
        async jwt({ token, user, account, profile }) {
            // console.log('JWT Callback:', { token, user, account });
            if (user) {
                console.log('✅ User logged in:', user.email);
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            // console.log('Session Callback:', { session, token });
            if (session.user) {
                session.user.id = token.id as string;
            }
            return session;
        },
        async signIn({ user, account, profile }) {
            console.log('👉 SignIn Callback:', { email: user.email, provider: account?.provider });
            return true;
        },
        async redirect({ url, baseUrl }) {
            console.log('🔀 Redirect Callback:', { url, baseUrl });
            // Allows relative callback URLs
            if (url.startsWith("/")) return `${baseUrl}${url}`
            // Allows callback URLs on the same origin
            else if (new URL(url).origin === baseUrl) return url
            return url
        }
    },
    secret: process.env.AUTH_SECRET,
    trustHost: true,
    basePath: '/api/auth',
    debug: true,
};
