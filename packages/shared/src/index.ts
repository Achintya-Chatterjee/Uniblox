export type ProductDto = {
  id: string;
  sku: string;
  name: string;
  unitPriceCents: number;
};

export type CartItemDto = {
  productId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
};

export type CartDto = {
  cartId: string;
  status: "OPEN" | "CHECKED_OUT";
  items: CartItemDto[];
  subtotalCents: number;
};

export type AddCartItemRequest = {
  cartId?: string;
  productId: string;
  quantity: number;
};

export type CheckoutRequest = {
  cartId: string;
  customerEmail: string;
  discountCode?: string;
};

export type CheckoutResponse = {
  orderId: string;
  sequenceNumber: number;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  appliedDiscountCode?: string;
  rewardCouponEligible: boolean;
};

export type GenerateDiscountRequest = {
  orderId: number;
};

export type GenerateDiscountResponse = {
  orderId: string;
  code: string;
  percentOff: number;
  status: string;
  alreadyExisted: boolean;
};

export type AdminStatsResponse = {
  itemsPurchasedCount: number;
  grossRevenueCents: number;
  discountGivenCents: number;
  netRevenueCents: number;
  discountCodesIssued: number;
  discountCodesUsed: number;
};

export type ApiErrorResponse = {
  error: {
    code: string;
    message: string;
    details: unknown;
  };
};
