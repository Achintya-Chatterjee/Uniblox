import type { AddCartItemRequest, CartDto } from "@uniblox/shared";

import { AppError } from "../lib/errors";
import { calculateSubtotal } from "../lib/money";
import { CartRepository } from "../repositories/cart";
import { ProductRepository } from "../repositories/product";

const cartRepository = new CartRepository();
const productRepository = new ProductRepository();

/**
 * Converts cart persistence model into API response DTO.
 *
 * @param cart Cart with items from repository.
 * @returns Cart DTO for API response.
 * @throws {AppError} When cart is not found.
 */
function toCartDto(cart: Awaited<ReturnType<CartRepository["getByIdWithItems"]>>): CartDto {
  if (!cart) {
    throw new AppError(404, "CART_NOT_FOUND", "Cart not found");
  }

  return {
    cartId: cart.id,
    status: cart.status,
    items: cart.items.map((item) => ({
      productId: item.productId,
      name: item.product.name,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceSnapshotCents,
      lineTotalCents: item.quantity * item.unitPriceSnapshotCents
    })),
    subtotalCents: calculateSubtotal(cart.items)
  };
}

/**
 * Cart use-cases exposed to controllers.
 */
export class CartService {
  /**
   * Adds an item to a cart and returns updated cart state.
   *
   * @param input Add-to-cart request payload.
   * @returns Updated cart DTO.
   * @throws {AppError} For invalid product or cart state.
   */
  async addItem(input: AddCartItemRequest): Promise<CartDto> {
    const product = await productRepository.findActiveById(input.productId);

    if (!product) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
    }

    let cartId = input.cartId;

    if (cartId) {
      const existingCart = await cartRepository.findById(cartId);

      if (!existingCart) {
        throw new AppError(404, "CART_NOT_FOUND", "Cart not found");
      }

      if (existingCart.status !== "OPEN") {
        throw new AppError(409, "CART_ALREADY_CHECKED_OUT", "Cart has already been checked out");
      }
    } else {
      const newCart = await cartRepository.createOpenCart();
      cartId = newCart.id;
    }

    await cartRepository.addOrIncrementItem({
      cartId,
      productId: product.id,
      quantity: input.quantity,
      unitPriceSnapshotCents: product.unitPriceCents
    });

    const cart = await cartRepository.getByIdWithItems(cartId);
    return toCartDto(cart);
  }

  /**
   * Returns cart by id.
   *
   * @param cartId Cart identifier.
   * @returns Cart DTO.
   * @throws {AppError} When cart is not found.
   */
  async getCart(cartId: string): Promise<CartDto> {
    const cart = await cartRepository.getByIdWithItems(cartId);
    return toCartDto(cart);
  }
}
