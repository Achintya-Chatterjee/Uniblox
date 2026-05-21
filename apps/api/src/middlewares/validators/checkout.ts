import { z } from "zod";

/**
 * Payload schema for checkout requests with optional discount code.
 */
export const checkoutSchema = z.object({
  cartId: z.string().min(1),
  customerEmail: z.string().email(),
  discountCode: z.string().min(1).optional()
});
