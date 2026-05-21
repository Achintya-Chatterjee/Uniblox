import cors from "cors";
import express from "express";

import { config } from "./lib/config";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler";
import adminRoutes from "./routes/admin";
import cartRoutes from "./routes/cart";
import checkoutRoutes from "./routes/checkout";
import productRoutes from "./routes/product";

/**
 * Express application instance with middleware and API routes mounted.
 */
const app = express();

app.use(
  cors({
    origin: config.corsOrigin
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use("/api/v1", productRoutes);
app.use("/api/v1", cartRoutes);
app.use("/api/v1", checkoutRoutes);
app.use("/api/v1", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
