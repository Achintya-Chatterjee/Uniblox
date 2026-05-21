import { z } from "zod";

/**
 * Payload schema for admin discount generation by order sequence id.
 */
export const generateDiscountSchema = z.object({
  orderId: z.coerce.number().int().positive()
});
