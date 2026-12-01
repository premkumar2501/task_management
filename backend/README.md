# Task Management API

Backend setup using Express 5, TypeScript, PostgreSQL, Prisma 7, Zod, bcrypt, jsonwebtoken, and Vitest.

## Setup

1. Copy `.env.example` to `.env` and set a PostgreSQL connection URL and a random JWT secret with at least 32 characters.
2. Install dependencies with `npm install`.
3. Generate the Prisma client with `npm run prisma:generate`.
4. Start the development server with `npm run dev`.

The server validates its environment on startup and exposes `GET /health` as a basic readiness check.

## Commands

- `npm run build` compiles the strictly typed TypeScript source.
- `npm test` runs the Vitest suite.
- `npm run prisma:validate` validates the Prisma schema.
- `npm run prisma:migrate` creates/applies a development migration.
- `npm run prisma:deploy` applies migrations in deployment environments.
- `npm run prisma:studio` opens Prisma Studio.

The Prisma schema is intentionally a setup shell; application models and API modules can be added as their requirements are defined.
