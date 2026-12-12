import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validateQuery } from "../middleware/validate.middleware.js";
import { userQuerySchema } from "../validators/task.validator.js";
import userController from "../controllers/user.controller.js";

const userRoutes = Router();

userRoutes.get(
  "/fetch",
  authMiddleware,
  validateQuery(userQuerySchema),
  userController.fetchUser,
);

export default userRoutes
