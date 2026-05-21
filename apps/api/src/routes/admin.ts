import { Router } from "express";

import { AdminController } from "../controllers/admin";
import { validateBody } from "../middlewares/validate-request";
import { generateDiscountSchema } from "../middlewares/validators/admin";

/**
 * Router for admin endpoints.
 */
const router = Router();
const adminController = new AdminController();

router.post("/admin/discounts/generate", validateBody(generateDiscountSchema), (req, res, next) =>
  adminController.generateDiscount(req, res, next)
);

router.get("/admin/stats", (req, res, next) => adminController.stats(req, res, next));

export default router;
