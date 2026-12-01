import type { RequestHandler } from "express";
import dashboardService from "../services/dashboard.service.js";

const getDashboardStats: RequestHandler = async (req, res) => {
  const user = req.user as { id: string; email: string }
  const stats = await dashboardService.getDashboardStats(user.id);

  res.status(200).json({ status: "success", data: stats });
};

export default {
  getDashboardStats,
};
