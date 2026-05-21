import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import { checkout } from "../lib/api";
import { formatCurrency } from "../lib/format";

const CART_ID_KEY = "uniblox-cart-id";

export function CheckoutPage() {
  const [customerEmail, setCustomerEmail] = useState("");
  const [discountCode, setDiscountCode] = useState("");
  const cartId = localStorage.getItem(CART_ID_KEY);

  const checkoutMutation = useMutation({
    mutationFn: () => {
      const cartId = localStorage.getItem(CART_ID_KEY);

      if (!cartId) {
        throw new Error("No active cart found");
      }

      return checkout({
        cartId,
        customerEmail,
        discountCode: discountCode.trim() || undefined
      });
    },
    onSuccess: () => {
      localStorage.removeItem(CART_ID_KEY);
    }
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    checkoutMutation.mutate();
  };

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-600">Enter your details and optionally apply a discount code.</p>
      </div>

      {!cartId ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No active cart found. <Link to="/" className="font-semibold underline">Add products first</Link>.
        </div>
      ) : null}

      <form className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" onSubmit={onSubmit}>
        <div>
          <label className="block text-sm font-medium text-slate-700" htmlFor="email">
            Customer Email
          </label>
          <input
            id="email"
            type="email"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-200 focus:ring"
            value={customerEmail}
            onChange={(event) => setCustomerEmail(event.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700" htmlFor="discount">
            Discount Code (Optional)
          </label>
          <input
            id="discount"
            type="text"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 uppercase outline-none ring-slate-200 focus:ring"
            value={discountCode}
            onChange={(event) => setDiscountCode(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={checkoutMutation.isPending || !cartId}
        >
          {checkoutMutation.isPending ? "Placing Order..." : "Place Order"}
        </button>
      </form>

      {checkoutMutation.isSuccess ? (
        <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          <p className="font-semibold">Order placed successfully.</p>
          <p className="mt-1">Order ID: {checkoutMutation.data.orderId}</p>
          <p>Total: {formatCurrency(checkoutMutation.data.totalCents)}</p>
          <p>
            Reward Eligible: {checkoutMutation.data.rewardCouponEligible ? "Yes" : "No"}
          </p>
        </div>
      ) : null}

      {checkoutMutation.isError ? (
        <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {(checkoutMutation.error as Error).message}
        </p>
      ) : null}
    </section>
  );
}
