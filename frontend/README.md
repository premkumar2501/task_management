# Taskflow frontend

The frontend is a React, TypeScript, and Vite application for managing projects and tasks. Project and task data is loaded from the backend API; authentication credentials are stored in browser `localStorage`.

## Requirements

- Node.js and npm
- The Taskflow backend, either locally or deployed

## Configure the API

Create `frontend/.env` and set `VITE_API_BASE_URL` to the backend API base URL, including `/api`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

For production, configure `VITE_API_BASE_URL` in the frontend host (Vercel) with the deployed backend URL, for example `https://your-backend.onrender.com/api`, then redeploy. Vite embeds this value at build time.

If `VITE_API_BASE_URL` is unset, the client uses `/api`; the development proxy in `vite.config.ts` forwards that path to the configured backend.

The backend must allow the frontend's origin in its `CORS_ORIGINS` setting.

## Run locally

From the `frontend` directory:

```sh
npm install
npm run dev
```

The development server prints the local URL, normally `http://localhost:5173`.

## Build and checks

```sh
npm run build
npm run lint
npm run preview
```

`npm run preview` serves the production build locally after running `npm run build`.

## Main areas

- `src/pages/` — authentication, dashboard, projects, and project tasks
- `src/components/` — shared layout, forms, task views, dialogs, and UI
- `src/utils/apiClient.ts` — API requests and authentication header
- `src/utils/workspaceApi.ts` — paginated project/task API helpers

## Assumptions made

The following are product assumptions and expectations for the application:

1. The application will support role-based access.
2. The project will be deployed using Docker and a CI/CD pipeline.
3. Users can drag and drop tasks between Kanban status columns.
4. The assignee's name is visible on each task card.
5. Users can filter tasks by assigned member.

The current build authenticates users and restricts project/task access to their owners, but does not yet include a separate role/permission model. It has no Docker or CI/CD configuration. The Kanban board does not support drag and drop; it shows assignee initials (with the name on hover), while the table shows the name. There is not yet an assignee filter.

## What I would improve with more time

- Add roles and permissions across the database, API authorization, and frontend.
- Add Docker images and a Compose setup, then automate linting, tests, builds, and deployment in CI/CD.
- Add accessible drag-and-drop between Kanban columns and persist status changes through the API.
- Display the full assignee name consistently on Kanban cards and provide a member/assignee selector when editing a task.
- Add an assignee query filter to the backend and expose it in the task filters.

See the [backend API endpoint reference](../backend/README.md#api-endpoint-reference) for the available routes.
