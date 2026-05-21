import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminService } from "../../src/services/admin";

const mocks = vi.hoisted(() => ({
  orderRepository: {
    findById: vi.fn(),
    sumItemsPurchased: vi.fn(),
    revenueTotals: vi.fn()
  },
  discountRepository: {
    getPolicy: vi.fn(),
    findByGeneratedOrderId: vi.fn(),
    createForOrder: vi.fn(),
    countIssued: vi.fn(),
    countUsed: vi.fn()
  },
  generateDiscountCode: vi.fn()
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

vi.mock("../../src/repositories/discount.repository", () => ({
  DiscountRepository: vi.fn(function DiscountRepository() {
    return mocks.discountRepository;
  })
}));

vi.mock("../../src/lib/discount-code", () => ({
  generateDiscountCode: mocks.generateDiscountCode
}));



describe("AdminService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return existing generated discount code for eligible order", async () => {
    mocks.orderRepository.findById.mockResolvedValue({ id: 3, publicId: "ord-public-3" });
    mocks.discountRepository.getPolicy.mockResolvedValue({ nthOrder: 3, isActive: true, rewardPercentOff: 10 });
    mocks.discountRepository.findByGeneratedOrderId.mockResolvedValue({
      code: "RW-EXISTING",
      percentOff: 10,
      status: "ACTIVE"
    });

    const service = new AdminService();
    const result = await service.generateDiscount(3);

    expect(result.alreadyExisted).toBe(true);
    expect(result.code).toBe("RW-EXISTING");
  });

  it("should throw an error when order is not eligible for reward", async () => {
    mocks.orderRepository.findById.mockResolvedValue({ id: 4, publicId: "ord-public-4" });
    mocks.discountRepository.getPolicy.mockResolvedValue({ nthOrder: 3, isActive: true, rewardPercentOff: 10 });

    const service = new AdminService();

    await expect(service.generateDiscount(4)).rejects.toMatchObject({
      code: "ORDER_NOT_ELIGIBLE_FOR_REWARD",
      statusCode: 400
    });
  });

  it("should create a new reward discount code when eligible and not pre-existing", async () => {
    mocks.orderRepository.findById.mockResolvedValue({ id: 6, publicId: "ord-public-6" });
    mocks.discountRepository.getPolicy.mockResolvedValue({ nthOrder: 3, isActive: true, rewardPercentOff: 15 });
    mocks.discountRepository.findByGeneratedOrderId.mockResolvedValue(null);
    mocks.generateDiscountCode.mockReturnValue("RW-NEWCODE1");
    mocks.discountRepository.createForOrder.mockResolvedValue({
      code: "RW-NEWCODE1",
      percentOff: 15,
      status: "ACTIVE"
    });

    const service = new AdminService();
    const result = await service.generateDiscount(6);

    expect(result.alreadyExisted).toBe(false);
    expect(result.code).toBe("RW-NEWCODE1");
    expect(mocks.discountRepository.createForOrder).toHaveBeenCalledWith({
      code: "RW-NEWCODE1",
      percentOff: 15,
      generatedFromOrderId: 6
    });
  });

  it("should return aggregated admin stats", async () => {
    mocks.orderRepository.sumItemsPurchased.mockResolvedValue(12);
    mocks.orderRepository.revenueTotals.mockResolvedValue({
      grossRevenueCents: 10000,
      discountGivenCents: 500,
      netRevenueCents: 9500
    });
    mocks.discountRepository.countIssued.mockResolvedValue(4);
    mocks.discountRepository.countUsed.mockResolvedValue(2);

    const service = new AdminService();
    const stats = await service.getStats();

    expect(stats).toEqual({
      itemsPurchasedCount: 12,
      grossRevenueCents: 10000,
      discountGivenCents: 500,
      netRevenueCents: 9500,
      discountCodesIssued: 4,
      discountCodesUsed: 2
    });
  });
});
