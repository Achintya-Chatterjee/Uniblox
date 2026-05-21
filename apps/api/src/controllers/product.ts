import type { NextFunction, Request, Response } from "express";

import { ProductService } from "../services/product";

const productService = new ProductService();

/**
 * HTTP controller for product endpoints.
 */
export class ProductController {
  /**
   * Handles product list requests.
   *
   * @param req Express request.
   * @param res Express response.
   * @param next Express next callback.
   */
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const products = await productService.listProducts();
      res.status(200).json({ products });
    } catch (error) {
      next(error);
    }
  }
}
