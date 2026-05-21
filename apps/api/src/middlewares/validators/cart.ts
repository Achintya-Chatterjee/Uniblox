import { z } from "zod";

/**
 * Payload schema for adding a product into an existing or new cart.
 */
export const addCartItemSchema = z.object({
  cartId: z.string().min(1).optional(),
  productId: z.string().min(1),
  quantity: z.number().int().positive()
});

/**
 * Path params schema for cart retrieval.
 */
export const cartIdParamSchema = z.object({
  cartId: z.string().min(1)
});
