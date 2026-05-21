import { beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutService } from "../../src/services/checkout";

const mocks = vi.hoisted(() => ({
  prisma: {
    $transaction: vi.fn()
  },
  cartRepository: {
    getByIdWithItems: vi.fn(),
    markCheckedOut: vi.fn()
  },
  orderRepository: {
    createFromCart: vi.fn()
  },
  discountRepository: {
    findByCode: vi.fn(),
    consumeCode: vi.fn(),
    getPolicy: vi.fn()
  }
}));

vi.mock("../../src/lib/prisma", () => ({
   prisma: mocks.prisma
 }));
 
vi.mock("../../src/repositories/cart", () => ({
   CartRepository: vi.fn(function CartRepository() {
     return mocks.cartRepository;
   })
 }));
 
vi.mock("../../src/repositories/order", () => ({
   OrderRepository: vi.fn(function OrderRepository() {
     return mocks.orderRepository;
   })
 }));
 
vi.mock("../../src/repositories/discount", () => ({
   DiscountRepository: vi.fn(function DiscountRepository() {
     return mocks.discountRepository;
   })
 }));

vi.mock("../../src/repositories/cart.repository", () => ({
  CartRepository: vi.fn(function CartRepository() {
    return mocks.cartRepository;
  })
}));

vi.mock("../../src/repositories/order.repository", () => ({
  OrderRepository: vi.fn(function OrderRepository() {
    return mocks.orderRepository;
  })
}));

vi.mock("../../src/repositories/discount.repository", () => ({
  DiscountRepository: vi.fn(function DiscountRepository() {
    return mocks.discountRepository;
  })
}));



describe("CheckoutService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.prisma.$transaction.mockImplementation(async (callback: (tx: object) => Promise<unknown>) =>
      callback({} as object)
    );
  });

  it("should reject invalid discount code", async () => {
    mocks.cartRepository.getByIdWithItems.mockResolvedValue({
      id: "c1",
      status: "OPEN",
      items: [{ quantity: 1, unitPriceSnapshotCents: 2000 }]
    });
    mocks.discountRepository.findByCode.mockResolvedValue(null);

    const service = new CheckoutService();

    await expect(
      service.checkout({
        cartId: "c1",
        customerEmail: "user@example.com",
        discountCode: "bad-code"
      })
    ).rejects.toMatchObject({
      code: "INVALID_DISCOUNT_CODE",
      statusCode: 400
    });
  });

  it("should apply valid discount code and consume it", async () => {
    mocks.cartRepository.getByIdWithItems.mockResolvedValue({
      id: "c1",
      status: "OPEN",
      items: [{ quantity: 2, unitPriceSnapshotCents: 1000 }]
    });
    mocks.discountRepository.findByCode.mockResolvedValue({
      code: "RW-TEST123",
      status: "ACTIVE",
      usedByOrderId: null,
      percentOff: 10,
      expiresAt: null
    });
    mocks.orderRepository.createFromCart.mockResolvedValue({
      id: 9,
      publicId: "ord_public",
      subtotalCents: 2000,
      discountCents: 200,
      totalCents: 1800,
      appliedDiscountCode: "RW-TEST123"
    });
    mocks.discountRepository.consumeCode.mockResolvedValue(true);
    mocks.discountRepository.getPolicy.mockResolvedValue({
      nthOrder: 3,
      isActive: true
    });

    const service = new CheckoutService();
    const result = await service.checkout({
      cartId: "c1",
      customerEmail: "user@example.com",
      discountCode: " rw-test123 "
    });

    expect(mocks.discountRepository.findByCode).toHaveBeenCalledWith("RW-TEST123", expect.anything());
    expect(mocks.discountRepository.consumeCode).toHaveBeenCalledWith("RW-TEST123", 9, expect.anything());
    expect(result.discountCents).toBe(200);
    expect(result.appliedDiscountCode).toBe("RW-TEST123");
  });

  it("should return conflict when discount consume guard fails", async () => {
    mocks.cartRepository.getByIdWithItems.mockResolvedValue({
      id: "c1",
      status: "OPEN",
      items: [{ quantity: 1, unitPriceSnapshotCents: 1000 }]
    });
    mocks.discountRepository.findByCode.mockResolvedValue({
      code: "RW-TEST123",
      status: "ACTIVE",
      usedByOrderId: null,
      percentOff: 10,
      expiresAt: null
    });
    mocks.orderRepository.createFromCart.mockResolvedValue({
      id: 10,
      publicId: "ord_public_2",
      subtotalCents: 1000,
      discountCents: 100,
      totalCents: 900,
      appliedDiscountCode: "RW-TEST123"
    });
    mocks.discountRepository.consumeCode.mockResolvedValue(false);

    const service = new CheckoutService();

    await expect(
      service.checkout({
        cartId: "c1",
        customerEmail: "user@example.com",
        discountCode: "RW-TEST123"
      })
    ).rejects.toMatchObject({
      code: "DISCOUNT_ALREADY_USED",
      statusCode: 409
    });
  });
});
