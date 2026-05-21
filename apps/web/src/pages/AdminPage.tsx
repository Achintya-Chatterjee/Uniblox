import { FormEvent, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import { fetchAdminStats, generateDiscount } from "../lib/api";
import { formatCurrency } from "../lib/format";

export function AdminPage() {
  const [orderId, setOrderId] = useState("");

  const statsQuery = useQuery({
    queryKey: ["admin-stats"],
    queryFn: fetchAdminStats
  });

  const generateMutation = useMutation({
    mutationFn: () =>
      generateDiscount({
        orderId: Number(orderId)
      }),
    onSuccess: () => {
      statsQuery.refetch();
    }
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    generateMutation.mutate();
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin</h1>
        <p className="mt-1 text-sm text-slate-600">Generate reward codes and monitor store performance.</p>
        <form className="mt-4 rounded-xl border border-slate-200 bg-white p-5" onSubmit={onSubmit}>
          <label htmlFor="orderId" className="block text-sm font-medium text-slate-700">
            Order Sequence Number
          </label>
          <input
            id="orderId"
            type="number"
            min="1"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-200 focus:ring"
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
            required
          />
          <button
            type="submit"
            className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending ? "Generating..." : "Generate Discount"}
          </button>
        </form>

        {generateMutation.isSuccess ? (
          <div className="mt-3 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            <p>Code: {generateMutation.data.code}</p>
            <p>Percent Off: {generateMutation.data.percentOff}%</p>
            <p>{generateMutation.data.alreadyExisted ? "Code already existed" : "New code generated"}</p>
          </div>
        ) : null}

        {generateMutation.isError ? (
          <p className="mt-3 rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700">
            {(generateMutation.error as Error).message}
          </p>
        ) : null}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Store Stats</h2>
        {statsQuery.isLoading ? <p>Loading stats...</p> : null}
        {statsQuery.data ? (
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs uppercase text-slate-500">Items Purchased</p>
              <p className="text-lg font-semibold text-slate-900">{statsQuery.data.itemsPurchasedCount}</p>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs uppercase text-slate-500">Gross Revenue</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(statsQuery.data.grossRevenueCents)}</p>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs uppercase text-slate-500">Discounts Given</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(statsQuery.data.discountGivenCents)}</p>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs uppercase text-slate-500">Net Revenue</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(statsQuery.data.netRevenueCents)}</p>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs uppercase text-slate-500">Discount Codes Issued</p>
              <p className="text-lg font-semibold text-slate-900">{statsQuery.data.discountCodesIssued}</p>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs uppercase text-slate-500">Discount Codes Used</p>
              <p className="text-lg font-semibold text-slate-900">{statsQuery.data.discountCodesUsed}</p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
