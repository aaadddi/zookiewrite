# SmartDocs Backend

Backend API for the SmartDocs application built with Express.js, PostgreSQL, Drizzle ORM, and Auth.js.

## Features

- 🔐 **Authentication** - Auth.js with Google, GitHub, and Credentials providers
- 🗄️ **Database** - PostgreSQL with Drizzle ORM
- 🚀 **Modern Stack** - TypeScript, Express.js, ES Modules
- 📝 **Type Safety** - Full TypeScript support with strict mode
- 🔄 **Hot Reload** - Development server with tsx watch
- 📚 **Comprehensive Docs** - Complete API and setup documentation

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Push database schema
npm run db:push

# Start development server
npm run dev
```

Server will start at `http://localhost:3001`

## Environment Variables

Create a `.env` file with the following:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/smartdocs

# Auth
AUTH_SECRET=your-secret-key-here
AUTH_TRUST_HOST=true

# OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Server
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Generate `AUTH_SECRET`:
```bash
openssl rand -base64 32
```

## Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm start            # Start production server
npm run db:generate  # Generate database migrations
npm run db:migrate   # Apply database migrations
npm run db:push      # Push schema to database (dev only)
npm run db:studio    # Open Drizzle Studio
```

## API Endpoints

### Health Check
- `GET /api/health` - Server health status
- `GET /api/health/db` - Database connection status

### Authentication
- `POST /api/auth/signin/credentials` - Sign in with email/password
- `GET /api/auth/signin/google` - Google OAuth
- `GET /api/auth/signin/github` - GitHub OAuth
- `GET /api/auth/session` - Get current session
- `POST /api/auth/signout` - Sign out

### User Management
- `GET /api/user/profile` - Get user profile (protected)
- `PUT /api/user/profile` - Update user profile (protected)

## Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[Setup Guide](../docs/setup.md)** - Installation and configuration
- **[API Reference](../docs/api-reference.md)** - Complete API documentation
- **[Database Schema](../docs/database-schema.md)** - Database structure
- **[Authentication](../docs/authentication.md)** - Auth.js setup and flows
- **[Environment Variables](../docs/environment-variables.md)** - Configuration options
- **[Development](../docs/development.md)** - Development workflow
- **[Deployment](../docs/deployment.md)** - Production deployment

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   └── auth.config.ts
│   ├── db/              # Database layer
│   │   ├── schema.ts    # Drizzle schema
│   │   └── index.ts     # Database connection
│   ├── middleware/      # Express middleware
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── routes/          # API routes
│   │   ├── health.routes.ts
│   │   └── user.routes.ts
│   ├── types/           # TypeScript types
│   │   └── api.types.ts
│   └── index.ts         # Application entry
├── drizzle/             # Database migrations
├── docs/                # Documentation
├── .env.example         # Environment template
├── drizzle.config.ts    # Drizzle configuration
└── package.json
```

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **Authentication:** Auth.js
- **Development:** tsx (hot reload)

## Database

### Schema Management

```bash
# View database in browser
npm run db:studio

# Generate migration from schema changes
npm run db:generate

# Apply migrations
npm run db:migrate

# Quick schema push (development only)
npm run db:push
```

### Tables

- `users` - User accounts
- `accounts` - OAuth provider accounts
- `sessions` - User sessions
- `verification_tokens` - Email verification tokens

See [Database Schema](../docs/database-schema.md) for details.

## Authentication

SmartDocs uses Auth.js for authentication with support for:

- **Google OAuth** - Sign in with Google
- **GitHub OAuth** - Sign in with GitHub
- **Credentials** - Email/password (requires implementation)

See [Authentication Guide](../docs/authentication.md) for setup instructions.

## Development

### Adding New Routes

1. Create route file in `src/routes/`
2. Register in `src/index.ts`
3. Update API documentation

### Adding Database Tables

1. Update `src/db/schema.ts`
2. Run `npm run db:generate`
3. Run `npm run db:migrate`
4. Update database documentation

See [Development Guide](../docs/development.md) for more details.

## Deployment

Deploy to:
- **Railway** - Easiest option with PostgreSQL included
- **Render** - Free tier available
- **Vercel** - Serverless deployment
- **Docker** - Containerized deployment
- **AWS EC2** - Full control

See [Deployment Guide](../docs/deployment.md) for platform-specific instructions.

## Testing

### Manual Testing

```bash
# Health check
curl http://localhost:3001/api/health

# Sign in
curl -X POST http://localhost:3001/api/auth/signin/credentials \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}' \
  -c cookies.txt

# Get profile
curl http://localhost:3001/api/user/profile -b cookies.txt
```

## Troubleshooting

### Database Connection Failed

```bash
# Check PostgreSQL status
brew services list  # macOS
systemctl status postgresql  # Linux

# Verify DATABASE_URL in .env
```

### Port Already in Use

```bash
# Find and kill process on port 3001
lsof -i :3001
kill -9 <PID>
```

See [Setup Guide](../docs/setup.md#troubleshooting) for more solutions.

## License

ISC

## Support

For issues or questions:
- Check the [documentation](../docs/README.md)
- Review [API Reference](../docs/api-reference.md)
- See [Troubleshooting](../docs/setup.md#troubleshooting)
