import type { NextFunction, Request, Response } from "express";

import { CheckoutService } from "../services/checkout";

const checkoutService = new CheckoutService();

/**
 * HTTP controller for checkout endpoint.
 */
export class CheckoutController {
  /**
   * Handles checkout requests.
   *
   * @param req Express request.
   * @param res Express response.
   * @param next Express next callback.
   */
  async checkout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await checkoutService.checkout(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
}
