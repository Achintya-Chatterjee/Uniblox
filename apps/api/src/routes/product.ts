import { Router } from "express";

import { ProductController } from "../controllers/product";

/**
 * Router for product-facing endpoints.
 */
const router = Router();
const productController = new ProductController();

router.get("/products", (req, res, next) => productController.list(req, res, next));

export default router;
