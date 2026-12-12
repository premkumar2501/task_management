import type { RequestHandler } from "express";
import { userQuerySchema } from "../validators/task.validator.js";
import userService from "../services/user.service.js";
import { successResponse } from "../utils/apiResponse.js";

const fetchUser: RequestHandler = async (req, res) => {
  const filter = userQuerySchema.parse(req.query);
  const userDetails = await userService.fetchUserDetail(
    filter.search ?? undefined,
  );
  successResponse(res, 200, userDetails);
};

export default { fetchUser };
