import express from "express";
import { errorHandler } from "./middleware/error.middleware.js";
import routes from "./routes/index.js";

export const app = express();

app.use(express.json());
app.use("/api", routes);

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use(errorHandler);
