import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import { addItemToCart, fetchProducts } from "../lib/api";
import { formatCurrency } from "../lib/format";

const CART_ID_KEY = "uniblox-cart-id";

export function ProductsPage() {
  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts
  });

  const addItemMutation = useMutation({
    mutationFn: (productId: string) => {
      const cartId = localStorage.getItem(CART_ID_KEY) ?? undefined;
      return addItemToCart({
        cartId,
        productId,
        quantity: 1
      });
    },
    onSuccess: (cart) => {
      localStorage.setItem(CART_ID_KEY, cart.cartId);
    }
  });

  if (isLoading) {
    return <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">Loading products...</p>;
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-600">Browse catalog and add items to your active cart.</p>
        </div>
        <Link to="/cart" className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
          View Cart
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {products?.map((product) => (
          <article key={product.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">{product.name}</h2>
            <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">SKU: {product.sku}</p>
            <p className="mt-4 text-xl font-bold text-slate-900">{formatCurrency(product.unitPriceCents)}</p>
            <button
              type="button"
              className="mt-4 w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={() => addItemMutation.mutate(product.id)}
              disabled={addItemMutation.isPending}
            >
              {addItemMutation.isPending ? "Adding..." : "Add to Cart"}
            </button>
          </article>
        ))}
      </div>

      {addItemMutation.isSuccess ? (
        <p className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          Item added to cart successfully.
        </p>
      ) : null}
      {addItemMutation.isError ? (
        <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {(addItemMutation.error as Error).message}
        </p>
      ) : null}
    </section>
  );
}
