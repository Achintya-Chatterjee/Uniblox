import { beforeEach, describe, expect, it, vi } from "vitest";
import { CartService } from "../../src/services/cart";
import { AppError } from "../../src/lib/errors";

const mocks = vi.hoisted(() => ({
  cartRepository: {
    findById: vi.fn(),
    createOpenCart: vi.fn(),
    addOrIncrementItem: vi.fn(),
    getByIdWithItems: vi.fn()
  },
  productRepository: {
    findActiveById: vi.fn()
  }
}));

vi.mock("../../src/repositories/cart", () => ({
  CartRepository: vi.fn(function CartRepository() {
    return mocks.cartRepository;
  })
}));
vi.mock("../../src/repositories/product", () => ({
  ProductRepository: vi.fn(function ProductRepository() {
    return mocks.productRepository;
  })
}));
vi.mock("../../src/repositories/product", () => ({
  ProductRepository: vi.fn(function ProductRepository() {
    return mocks.productRepository;
  })
}));
vi.mock("../../src/repositories/product", () => ({
  ProductRepository: vi.fn(function ProductRepository() {
    return mocks.productRepository;
  })
}));

vi.mock("../../src/repositories/product.repository", () => ({
  ProductRepository: vi.fn(function ProductRepository() {
    return mocks.productRepository;
  })
}));



describe("CartService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(" should throw PRODUCT_NOT_FOUND when product does not exist", async () => {
    mocks.productRepository.findActiveById.mockResolvedValue(null);
    const service = new CartService();

    await expect(service.addItem({ productId: "p1", quantity: 1 })).rejects.toMatchObject({
      code: "PRODUCT_NOT_FOUND",
      statusCode: 404
    });
  });

  it("should create a cart and return subtotal for a new add-to-cart flow", async () => {
    mocks.productRepository.findActiveById.mockResolvedValue({
      id: "p1",
      unitPriceCents: 1500
    });
    mocks.cartRepository.createOpenCart.mockResolvedValue({ id: "c1" });
    mocks.cartRepository.getByIdWithItems.mockResolvedValue({
      id: "c1",
      status: "OPEN",
      items: [
        {
          productId: "p1",
          quantity: 2,
          unitPriceSnapshotCents: 1500,
          product: { name: "Test Product" }
        }
      ]
    });

    const service = new CartService();
    const result = await service.addItem({ productId: "p1", quantity: 2 });

    expect(mocks.cartRepository.createOpenCart).toHaveBeenCalledTimes(1);
    expect(mocks.cartRepository.addOrIncrementItem).toHaveBeenCalledWith({
      cartId: "c1",
      productId: "p1",
      quantity: 2,
      unitPriceSnapshotCents: 1500
    });
    expect(result.subtotalCents).toBe(3000);
    expect(result.items).toHaveLength(1);
  });

  it("should throw CART_ALREADY_CHECKED_OUT for non-open carts", async () => {
    mocks.productRepository.findActiveById.mockResolvedValue({
      id: "p1",
      unitPriceCents: 1500
    });
    mocks.cartRepository.findById.mockResolvedValue({
      id: "c1",
      status: "CHECKED_OUT"
    });

    const service = new CartService();

    await expect(service.addItem({ cartId: "c1", productId: "p1", quantity: 1 })).rejects.toMatchObject({
      code: "CART_ALREADY_CHECKED_OUT",
      statusCode: 409
    });
  });
});
