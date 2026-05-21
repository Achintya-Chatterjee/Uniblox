import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodTypeAny } from "zod";

import { AppError } from "../lib/errors";

/**
 * Internal factory that builds request validators for body/params.
 *
 * @param schema Zod schema to validate against.
 * @param pick Selector extracting payload from request.
 * @param assign Mutator writing parsed payload back to request.
 * @returns Express middleware that validates and forwards parsed data.
 */
function makeValidator(
  schema: ZodTypeAny,
  pick: (req: Request) => unknown,
  assign: (req: Request, value: unknown) => void
): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(pick(req));

    if (!parsed.success) {
      next(
        new AppError(400, "VALIDATION_ERROR", "Request validation failed", {
          issues: parsed.error.issues
        })
      );
      return;
    }

    assign(req, parsed.data);
    next();
  };
}

/**
 * Creates a body validation middleware using a Zod schema.
 *
 * @param schema Zod schema for request body.
 * @returns Express middleware that validates and narrows `req.body`.
 */
export const validateBody = (schema: ZodTypeAny): RequestHandler =>
  makeValidator(
    schema,
    (req) => req.body,
    (req, value) => {
      req.body = value;
    }
  );

/**
 * Creates a params validation middleware using a Zod schema.
 *
 * @param schema Zod schema for route params.
 * @returns Express middleware that validates and narrows `req.params`.
 */
export const validateParams = (schema: ZodTypeAny): RequestHandler =>
  makeValidator(
    schema,
    (req) => req.params,
    (req, value) => {
      req.params = value as Request["params"];
    }
  );
