import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { LoginInput, SignupInput } from "../validators/auth.validator.js";
import { generateJwt } from "../utils/jwt.js";
import { authenticateUser, createUser } from "../services/auth.service.js";

type AuthResponse = {
  status: "success";
  data: {
    user: {
      id: string;
      name: string;
      email: string;
    };
    token: string;
  };
};

export const signup: RequestHandler<
  ParamsDictionary,
  unknown,
  SignupInput
> = async (req, res) => {
  const user = await createUser(req.body);
  if (!user) {
    res
      .status(409)
      .json({
        status: "error",
        message: "An account with this email already exists.",
      });
    return;
  }

  const token = generateJwt({ id: user.id, email: user.email });

  res.status(201).json({
    status: "success",
    data: { user, token },
  } satisfies AuthResponse);
};

export const login: RequestHandler<
  ParamsDictionary,
  unknown,
  LoginInput
> = async (req, res) => {
  const user = await authenticateUser(req.body);
  if (!user) {
    res
      .status(401)
      .json({ status: "error", message: "Email or password is incorrect." });
    return;
  }

  const token = generateJwt({ id: user.id, email: user.email });

  res.status(200).json({
    status: "success",
    data: {
      user,
      token,
    },
  } satisfies AuthResponse);
};
