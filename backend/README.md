# Task Management API

Backend setup using Express 5, TypeScript, PostgreSQL, Prisma 7, Zod, bcrypt, jsonwebtoken, and Vitest.

## Setup

1. Copy `.env.example` to `.env` and set a PostgreSQL connection URL, a random JWT secret with at least 32 characters, and `CORS_ORIGINS` to the comma-separated frontend origins allowed to call the API.
2. Install dependencies with `npm install`.
3. Generate the Prisma client with `npm run prisma:generate` (also run automatically by dev/build).
4. Create/apply the initial schema migration with `npm run prisma:migrate`.
5. Start the development server with `npm run dev`.

The server validates its environment on startup and exposes `GET /health` as a basic readiness check.
The default allowed origin is `http://localhost:5173`. Configure the production frontend origin(s) in `CORS_ORIGINS`. API requests are rate-limited (with a stricter limit for authentication routes), JSON request bodies are capped at 100 KB, and Helmet security headers are enabled.

## Authentication

- `POST /api/auth/signup` accepts `{ "name": "...", "email": "...", "password": "..." }`.
- `POST /api/auth/login` accepts `{ "email": "...", "password": "..." }`.
- Both routes return a user object without its password hash and a signed JWT. Passwords must be at least 8 characters and no more than 72 UTF-8 bytes.
- Protected routes use the `authMiddleware`; it sets the verified `{ id, email }` claims on `req.user`.

## Projects, tasks, and dashboard

All endpoints below require `Authorization: Bearer <token>`.

- `POST /api/projects`, paginated `GET /api/projects`, `GET /api/projects/:projectId`, `PUT /api/projects/:projectId`, `DELETE /api/projects/:projectId`
- `POST /api/tasks/create` (body includes `projectId`)
- `GET /api/tasks` (paginated, filterable), `GET /api/tasks/:taskId`
- `GET /api/projects/:projectId/tasks` (paginated, filterable by project)
- `PUT /api/tasks/:taskId`, `DELETE /api/tasks/:taskId`
- `GET /api/dashboard`

Project and task listing support `page` and `limit` query parameters and return `{ data, meta: { total, page, limit, totalPages } }`. Task listing also supports `status`, `priority`, `dueDate` (`YYYY-MM-DD`), `dueBefore` (`YYYY-MM-DD`), and `search`. The schema already contains the Project and Task relations; apply pending schema changes with `npm run prisma:migrate`.

## Commands

- `npm run build` generates the Prisma client and compiles the strictly typed source.
- `npm test` runs the Vitest suite.
- `npm run prisma:validate` validates the Prisma schema.
- `npm run prisma:migrate` creates/applies a development migration.
- `npm run prisma:deploy` applies migrations in deployment environments.
- `npm run prisma:studio` opens Prisma Studio.

The Prisma schema defines users, owned projects, project tasks, task status, and priority.
