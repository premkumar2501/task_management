# Task Management API

Express 5 and TypeScript REST API with PostgreSQL, Prisma 7, Zod validation, JWT authentication, and Jest tests.

## Requirements

- Node.js and npm
- PostgreSQL

## Configure and run locally

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `DATABASE_URL` to a PostgreSQL connection string and `JWT_SECRET` to a random secret of at least 32 characters.
3. Set `CORS_ORIGINS` to the comma-separated frontend origins allowed to call the API. The defaults include `http://localhost:5173` and `https://task-management-ivory-beta.vercel.app`.
4. From the `backend` directory, install dependencies, apply the development migration, and start the API:

```sh
npm install
npm run prisma:migrate
npm run dev
```

The API listens on `PORT` (default `3000`), uses the `/api` prefix for application routes, and exposes `GET /health` for readiness checks.

## Render deployment

Configure the Render web service with:

- **Root Directory:** `backend`
- **Build Command:** `npm ci && npm run build`
- **Start Command:** `npm start`
- **Pre-Deploy Command:** `npm run prisma:deploy` (when applying database migrations)

Set `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGINS` in Render's environment settings. For this frontend, use:

```text
CORS_ORIGINS=http://localhost:5173,https://task-management-ivory-beta.vercel.app
```

An environment value overrides the code default.

## API endpoint reference

The API is mounted at `/api`. Authentication endpoints are public; all other endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Readiness check |
| `POST` | `/api/auth/signup` | Public | Create an account; body: `{ "name": "...", "email": "...", "password": "..." }` |
| `POST` | `/api/auth/login` | Public | Sign in; body: `{ "email": "...", "password": "..." }` |
| `POST` | `/api/projects` | Authenticated | Create a project; body: `{ "name": "...", "description": "..." }` |
| `GET` | `/api/projects?page=1&limit=10` | Authenticated | List the signed-in user's projects |
| `GET` | `/api/projects/:projectId` | Authenticated | Get a project |
| `PUT` | `/api/projects/:projectId` | Authenticated | Update a project |
| `DELETE` | `/api/projects/:projectId` | Authenticated | Delete a project and its tasks |
| `POST` | `/api/tasks/create` | Authenticated | Create a task; body includes `projectId`, `title`, and `dueDate` |
| `GET` | `/api/tasks?page=1&limit=10` | Authenticated | List the signed-in user's tasks |
| `GET` | `/api/tasks/:taskId` | Authenticated | Get a task |
| `PUT` | `/api/tasks/:taskId` | Authenticated | Update a task |
| `DELETE` | `/api/tasks/:taskId` | Authenticated | Delete a task |
| `GET` | `/api/projects/:projectId/tasks?page=1&limit=10` | Authenticated | List tasks for a project |
| `GET` | `/api/dashboard` | Authenticated | Get task and status summary statistics |

Project and task list endpoints accept `page` (default `1`) and `limit` (default `10`, maximum `100`). Task lists also accept `status` (`TODO`, `IN_PROGRESS`, `DONE`), `priority` (`LOW`, `MEDIUM`, `HIGH`), `dueDate` and `dueBefore` (`YYYY-MM-DD`), and `search`.

Successful responses use `{ "status": "success", "data": ... }`. Paginated responses contain `{ "data": [...], "meta": { "total": 0, "page": 1, "limit": 10, "totalPages": 0 } }` in the envelope's `data`.

## Development commands

- `npm run dev` — generate the Prisma client and run the TypeScript server with watch mode.
- `npm run build` — generate the Prisma client and compile the backend.
- `npm start` — start the compiled production server.
- `npm test` — build and run Jest unit and API integration tests.
- `npm run prisma:validate` — validate the Prisma schema.
- `npm run prisma:migrate` — create/apply a development migration.
- `npm run prisma:deploy` — apply existing migrations in deployment environments.
- `npm run prisma:studio` — open Prisma Studio.
