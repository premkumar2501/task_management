import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { LoginInput, SignupInput } from "../validators/auth.validator.js";
import { generateJwt } from "../utils/jwt.js";
import authService, { type AuthUser } from "../services/auth.service.js";
import { errorResponse, successResponse } from "../utils/apiResponse.js";
import { comparePassword } from "../utils/password.js";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
} as const;

const signup: RequestHandler<ParamsDictionary, unknown, SignupInput> = async (
  req,
  res,
) => {
  const { email } = req.body;
  const existUser = await authService.getUserById({
    where: { email },
    select: { id: true },
  });
  if (existUser) {
    errorResponse(res, 409, "An account with this email already exists.");
  }
  const user = await authService.createUser(req.body);

  const token = generateJwt({ id: user.id, email: user.email });

  successResponse(res, 201, { user, token });
};

const login: RequestHandler<ParamsDictionary, unknown, LoginInput> = async (
  req,
  res,
) => {
  const { email, password } = req.body;
  const existUser = await authService.getUserById({
    where: { email: email },
    select: {
      ...publicUserSelect,
      passwordHash: true,
    },
  });
  if (existUser === null) {
    errorResponse(res, 401, "User not exists. Please signup first.");
    return;
  }
  const isPasswordValid = await comparePassword(
    password,
    (existUser as AuthUser & { passwordHash: string }).passwordHash,
  );
  if (!isPasswordValid) {
    errorResponse(res, 401, "Password is incorrect.");
    return;
  }

  const token = generateJwt({ id: existUser.id, email: existUser.email });

  successResponse(res, 200, { user: existUser, token });
};

export default {
  signup,
  login,
};
