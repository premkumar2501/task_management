import { prisma } from "../config/prisma.js";

const fetchUserDetail = async (search: string | undefined) => {
  const user = prisma.user.findMany({
    where: search
      ? {
          OR: [
            {
              name: { contains: search, mode: "insensitive" },
              email: { contains: search, mode: "insensitive" },
            },
          ],
        }
      : {},
    select: { id: true, name: true, email: true },
  });
  return user;
};

export default { fetchUserDetail };
