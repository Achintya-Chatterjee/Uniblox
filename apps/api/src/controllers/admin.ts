import type { NextFunction, Request, Response } from "express";

import { AdminService } from "../services/admin";

const adminService = new AdminService();

/**
 * HTTP controller for admin endpoints.
 */
export class AdminController {
  /**
   * Handles reward discount generation requests.
   *
   * @param req Express request.
   * @param res Express response.
   * @param next Express next callback.
   */
  async generateDiscount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const discount = await adminService.generateDiscount(req.body.orderId);
      res.status(200).json(discount);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handles admin stats retrieval requests.
   *
   * @param _req Express request.
   * @param res Express response.
   * @param next Express next callback.
   */
  async stats(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await adminService.getStats();
      res.status(200).json(stats);
    } catch (error) {
      next(error);
    }
  }
}
