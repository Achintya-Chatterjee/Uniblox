import type { NextFunction, Request, Response } from "express";

import { AppError, isAppError } from "../lib/errors";

/**
 * Fallback route handler for unmatched paths.
 *
 * @param _req Express request.
 * @param _res Express response.
 * @param next Express next callback.
 */
export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, "NOT_FOUND", "Resource not found"));
}

/**
 * Global error middleware that formats {@link AppError} and unexpected failures
 * into a consistent API error shape.
 *
 * @param error Thrown error from route handlers or middleware.
 * @param _req Express request.
 * @param res Express response.
 * @param _next Express next callback.
 */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (isAppError(error)) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      }
    });
    return;
  }

  console.error(error);

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
      details: null
    }
  });
}
