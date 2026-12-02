process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/task_management_test";
process.env.JWT_SECRET = "jest-test-secret-that-is-at-least-32-characters";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CORS_ORIGINS =
  "http://localhost:5173,https://task-management-ivory-beta.vercel.app";
