import { Router } from "express";
import dashboardController from "../controllers/dashboard.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

export const dashboardRoutes = Router();

dashboardRoutes.get("/", authMiddleware, dashboardController.getDashboardStats);
