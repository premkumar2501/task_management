import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.middleware.js";
import routes from "./routes/index.js";

export const app = express();

const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many requests. Please try again later.",
  },
});
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many authentication attempts. Please try again later.",
  },
});

app.use(
  morgan(env.NODE_ENV === "production" ? "combined" : "dev", {
    skip: () => env.NODE_ENV === "test",
  }),
);
app.use(helmet());
app.use((request, response, next) => {
  const origin = request.get("origin");
  if (origin && !env.CORS_ORIGINS.includes(origin)) {
    response
      .status(403)
      .json({ status: "error", message: "Origin is not allowed." });
    return;
  }
  next();
});
app.use(
  cors({
    origin: env.CORS_ORIGINS,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
    maxAge: 600,
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use("/api/auth", authRateLimit);
app.use("/api", apiRateLimit);
app.use("/api", routes);

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use(errorHandler);
