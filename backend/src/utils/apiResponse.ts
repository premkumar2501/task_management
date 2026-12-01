import { type Response } from "express";

export const successResponse = <T>(
  response: Response,
  statusCode: number,
  data: T,
) => {
  response.status(statusCode).json({
    status: "success",
    data,
  });
};

export const errorResponse = <T = unknown>(
  response: Response,
  statusCode: number,
  message: string,
  data?: T,
): void => {
  response.status(statusCode).json({
    status: "error",
    message,
    ...(data !== undefined && { data }),
  });
};
