import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import { fetchCart } from "../lib/api";
import { formatCurrency } from "../lib/format";

const CART_ID_KEY = "uniblox-cart-id";

export function CartPage() {
  const cartId = localStorage.getItem(CART_ID_KEY);

  const { data: cart, isLoading, isError, error } = useQuery({
    queryKey: ["cart", cartId],
    queryFn: () => fetchCart(cartId as string),
    enabled: Boolean(cartId)
  });

  if (!cartId) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-600">Add items from the products page to get started.</p>
        <Link to="/" className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
          Browse Products
        </Link>
      </section>
    );
  }

  if (isLoading) {
    return <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">Loading cart...</p>;
  }

  if (isError) {
    return <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{(error as Error).message}</p>;
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cart</h1>
          <p className="text-sm text-slate-600">Review items before checkout.</p>
        </div>
        <Link to="/checkout" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
          Go to Checkout
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <ul className="space-y-3">
          {cart?.items.map((item) => (
            <li key={item.productId} className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm">
              <span>
                {item.name} <span className="text-slate-500">x {item.quantity}</span>
              </span>
              <span className="font-medium">{formatCurrency(item.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-right text-base font-semibold">
          Subtotal: {formatCurrency(cart?.subtotalCents ?? 0)}
        </p>
      </div>
    </section>
  );
}
