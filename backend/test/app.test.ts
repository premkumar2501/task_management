import { once } from "node:events";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("application security middleware", () => {
  let server: Server | undefined;
  let baseUrl: string;
  const originalEnvironment: Record<string, string | undefined> = {};
  const testEnvironment: Record<string, string> = {
    NODE_ENV: "test",
    PORT: "3000",
    CORS_ORIGINS: "http://localhost:5173",
    DATABASE_URL:
      "postgresql://user:password@localhost:5432/task_management?schema=public",
    JWT_SECRET: "a-secure-test-secret-with-more-than-thirty-two-characters",
    JWT_EXPIRES_IN: "1d",
  };

  beforeAll(async () => {
    for (const [key, value] of Object.entries(testEnvironment)) {
      originalEnvironment[key] = process.env[key];
      process.env[key] = value;
    }

    const { app } = await import("../src/app.js");
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("The test API server did not start.");
    }
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => (error ? reject(error) : resolve()));
      });
    }
    for (const key of Object.keys(testEnvironment)) {
      const originalValue = originalEnvironment[key];
      if (originalValue === undefined) delete process.env[key];
      else process.env[key] = originalValue;
    }
  });

  it("adds Helmet headers and only allows configured CORS origins", async () => {
    const healthResponse = await fetch(`${baseUrl}/health`);
    expect(healthResponse.headers.get("x-powered-by")).toBeNull();
    expect(healthResponse.headers.get("x-content-type-options")).toBe("nosniff");

    const allowedPreflight = await fetch(`${baseUrl}/api/auth/login`, {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:5173",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "authorization,content-type",
      },
    });
    expect(allowedPreflight.headers.get("access-control-allow-origin")).toBe(
      "http://localhost:5173",
    );

    const rejectedPreflight = await fetch(`${baseUrl}/api/auth/login`, {
      method: "OPTIONS",
      headers: {
        Origin: "https://untrusted.example",
        "Access-Control-Request-Method": "POST",
      },
    });
    expect(rejectedPreflight.status).toBe(403);
    expect(rejectedPreflight.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("limits repeated authentication requests", async () => {
    const responses = [];
    for (let attempt = 0; attempt < 11; attempt += 1) {
      responses.push(
        await fetch(`${baseUrl}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "invalid", password: "x" }),
        }),
      );
    }

    expect(responses.map((response) => response.status)).toEqual([
      ...Array<number>(10).fill(400),
      429,
    ]);
    expect(responses[10]?.headers.get("ratelimit-limit")).toBe("10");
  });
});
