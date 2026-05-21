import type {
  AddCartItemRequest,
  AdminStatsResponse,
  ApiErrorResponse,
  CartDto,
  CheckoutRequest,
  CheckoutResponse,
  GenerateDiscountRequest,
  GenerateDiscountResponse,
  ProductDto
} from "@uniblox/shared";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    ...init
  });

  if (!response.ok) {
    const errorPayload = (await response.json()) as ApiErrorResponse;
    throw new Error(errorPayload.error.message);
  }

  return (await response.json()) as T;
}

export async function fetchProducts(): Promise<ProductDto[]> {
  const response = await apiFetch<{ products: ProductDto[] }>("/products");
  return response.products;
}

export async function addItemToCart(payload: AddCartItemRequest): Promise<CartDto> {
  return apiFetch<CartDto>("/cart/items", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function fetchCart(cartId: string): Promise<CartDto> {
  return apiFetch<CartDto>(`/cart/${cartId}`);
}

export async function checkout(payload: CheckoutRequest): Promise<CheckoutResponse> {
  return apiFetch<CheckoutResponse>("/checkout", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function generateDiscount(payload: GenerateDiscountRequest): Promise<GenerateDiscountResponse> {
  return apiFetch<GenerateDiscountResponse>("/admin/discounts/generate", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function fetchAdminStats(): Promise<AdminStatsResponse> {
  return apiFetch<AdminStatsResponse>("/admin/stats");
}
