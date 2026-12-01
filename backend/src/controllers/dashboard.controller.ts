import type { RequestHandler } from "express";
import { getDashboardStats as getDashboardStatsForUser } from "../services/dashboard.service.js";
import { requireAuthenticatedUser } from "../utils/require-authenticated-user.js";

export const getDashboardStats: RequestHandler = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const stats = await getDashboardStatsForUser(user.id);

  res.status(200).json({ status: "success", data: stats });
};
