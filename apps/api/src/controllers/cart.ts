import type { NextFunction, Request, Response } from "express";

import { CartService } from "../services/cart";

const cartService = new CartService();

/**
 * HTTP controller for cart endpoints.
 */
export class CartController {
  /**
   * Handles add-to-cart requests.
   *
   * @param req Express request.
   * @param res Express response.
   * @param next Express next callback.
   */
  async addItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await cartService.addItem(req.body);
      res.status(200).json(cart);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handles get-cart requests by cart id.
   *
   * @param req Express request.
   * @param res Express response.
   * @param next Express next callback.
   */
  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await cartService.getCart(req.params.cartId as string);
      res.status(200).json(cart);
    } catch (error) {
      next(error);
    }
  }
}
