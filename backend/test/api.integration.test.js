import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import request from "supertest";

const prisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  project: {
    create: jest.fn(),
  },
};

jest.unstable_mockModule("../dist/src/config/prisma.js", () => ({ prisma }));

const { app } = await import("../dist/src/app.js");
const { generateJwt } = await import("../dist/src/utils/jwt.js");

describe("API integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.user.findUnique.mockResolvedValue(null);
  });

  it("signs up a user and returns an authentication token", async () => {
    const user = {
      id: "user-1",
      name: "Test User",
      email: "test@example.com",
    };
    prisma.user.create.mockResolvedValue(user);

    const response = await request(app).post("/api/auth/signup").send({
      name: user.name,
      email: user.email,
      password: "a-secure-password",
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      status: "success",
      data: {
        user,
        token: expect.any(String),
      },
    });
    expect(prisma.user.create).toHaveBeenCalledTimes(1);
  });

  it("authenticates project creation and returns the created project", async () => {
    const owner = {
      id: "user-1",
      email: "test@example.com",
    };
    const project = {
      id: "project-1",
      name: "Integration project",
      description: "Created through the API",
      ownerId: owner.id,
      createdAt: "2026-12-02T00:00:00.000Z",
      owner: { id: owner.id, name: "Test User" },
      _count: { tasks: 0 },
    };
    prisma.project.create.mockResolvedValue(project);

    const response = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${generateJwt(owner)}`)
      .send({
        name: project.name,
        description: project.description,
      });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      status: "success",
      data: project,
    });
    expect(prisma.project.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          name: project.name,
          description: project.description,
          ownerId: owner.id,
        },
      }),
    );
  });

  it("allows preflight requests from the production frontend origin", async () => {
    const response = await request(app)
      .options("/api/projects")
      .set("Origin", "https://task-management-ivory-beta.vercel.app")
      .set("Access-Control-Request-Method", "GET");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe(
      "https://task-management-ivory-beta.vercel.app",
    );
  });
});
