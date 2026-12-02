import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const prisma = {
  user: {
    create: jest.fn(),
  },
};

jest.unstable_mockModule("../dist/src/config/prisma.js", () => ({ prisma }));

const { default: authService } = await import(
  "../dist/src/services/auth.service.js"
);
const { comparePassword } = await import("../dist/src/utils/password.js");

describe("authService.createUser", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("persists a password hash and returns the public user", async () => {
    const input = {
      name: "Test User",
      email: "test@example.com",
      password: "a-secure-password",
    };
    prisma.user.create.mockImplementation(async ({ data }) => ({
      id: "user-1",
      name: data.name,
      email: data.email,
    }));

    const user = await authService.createUser(input);

    const [{ data }] = prisma.user.create.mock.calls[0];
    expect(data.passwordHash).not.toBe(input.password);
    await expect(comparePassword(input.password, data.passwordHash)).resolves.toBe(
      true,
    );
    expect(user).toEqual({
      id: "user-1",
      name: input.name,
      email: input.email,
    });
  });
});
