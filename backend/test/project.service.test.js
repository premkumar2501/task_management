import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const projects = [
  {
    id: "project-1",
    name: "Test project",
  },
];

const prisma = {
  $transaction: jest.fn(),
  project: {
    count: jest.fn(),
    findMany: jest.fn(),
  },
};

jest.unstable_mockModule("../dist/src/config/prisma.js", () => ({ prisma }));

const { default: projectService } = await import(
  "../dist/src/services/project.service.js"
);

describe("projectService.fetchProjects", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.project.count.mockResolvedValue(23);
    prisma.project.findMany.mockResolvedValue(projects);
    prisma.$transaction.mockImplementation((operations) =>
      Promise.all(operations),
    );
  });

  it("scopes results to the owner and returns pagination metadata", async () => {
    const result = await projectService.fetchProjects("owner-1", {
      page: 2,
      limit: 10,
    });

    expect(prisma.project.count).toHaveBeenCalledWith({
      where: { ownerId: "owner-1" },
    });
    expect(prisma.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ownerId: "owner-1" },
        skip: 10,
        take: 10,
      }),
    );
    expect(result).toEqual({
      data: projects,
      meta: {
        total: 23,
        page: 2,
        limit: 10,
        totalPages: 3,
      },
    });
  });
});
