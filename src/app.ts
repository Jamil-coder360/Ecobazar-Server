import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import routeRouter from "./routes/route.js";
import { globalErrorHandler } from "./middleware/globalerrorhandler.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") ?? "*", credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Backend API is running" });
});

app.use("/api/v1", routeRouter);

app.use(globalErrorHandler);
app.use((_req, res) => res.status(404).json({ success: false, message: "Route not found" }));

export default app;
