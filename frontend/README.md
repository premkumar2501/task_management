# Taskflow frontend

A responsive task-management UI built with React, TypeScript, Vite, React Router, Tailwind CSS, Radix UI primitives, and Lucide icons. The app uses sample data and browser `localStorage`; it does not connect to a backend.

## Run locally

```sh
npm install
npm run dev
```

Use any valid email and a password of at least six characters to sign in or create an account. Append `@error.test` to an email address to preview the mock sign-in error state.

```sh
npm run build
npm run lint
```

## Structure

```text
src/
├── components/       # Navigation, loading, modals, Kanban board, task table
├── context/          # Shared project/task state and localStorage persistence
├── pages/            # Authentication, dashboard, projects, project tasks
├── App.tsx           # Routes and protected-route handling
├── mockData.ts       # Initial projects and tasks
└── types.ts          # Shared domain types
```

Projects and tasks can be created, updated, filtered, and saved locally. Clear `taskflow-token`, `taskflow-user`, `taskflow-projects`, and `taskflow-tasks` from localStorage to reset the demo.
