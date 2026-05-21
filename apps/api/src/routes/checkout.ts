import { Router } from "express";

import { CheckoutController } from "../controllers/checkout";
import { validateBody } from "../middlewares/validate-request";
import { checkoutSchema } from "../middlewares/validators/checkout";

/**
 * Router for checkout endpoint.
 */
const router = Router();
const checkoutController = new CheckoutController();

router.post("/checkout", validateBody(checkoutSchema), (req, res, next) =>
  checkoutController.checkout(req, res, next)
);

export default router;
