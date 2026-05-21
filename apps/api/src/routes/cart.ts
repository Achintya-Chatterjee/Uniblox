import { Router } from "express";

import { CartController } from "../controllers/cart";
import { validateBody, validateParams } from "../middlewares/validate-request";
import { addCartItemSchema, cartIdParamSchema } from "../middlewares/validators/cart";

/**
 * Router for cart-related endpoints.
 */
const router = Router();
const cartController = new CartController();

router.post("/cart/items", validateBody(addCartItemSchema), (req, res, next) =>
  cartController.addItem(req, res, next)
);

router.get("/cart/:cartId", validateParams(cartIdParamSchema), (req, res, next) =>
  cartController.getById(req, res, next)
);

export default router;
