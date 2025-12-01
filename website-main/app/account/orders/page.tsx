"use client";

import React, { useState } from "react";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import SiteNav from "@/app/components/SiteNav";
import Reveal from "@/app/components/Reveal";
import api from "@/lib/api";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function OrdersPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<{
    orderNumber: string;
    status: string;
    created_at: string;
    total: number;
    name: string;
    email: string;
  } | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);

    const trimmed = orderNumber.trim();
    if (!trimmed) {
      setError("Please enter your order number.");
      return;
    }

    setLoading(true);
    const res = await api.lookupOrderByNumber(trimmed);
    setLoading(false);

    const data: any = res.data;

    if (res.error || !data || !data.success) {
      setError(res.error || data?.message || "Order not found.");
      return;
    }

    const o = data.order;
    setOrder({
      orderNumber: o.orderNumber,
      status: o.status ?? "pending",
      created_at: o.created_at,
      total: Number(o.total ?? 0),
      name: o.name,
      email: o.email,
    });
  };

  return (
    <main className={`${jakarta.className} w-full min-h-screen text-[#191919] bg-white`}>
      <SiteNav />

      {/* Hero / Intro */}
      <section className="pt-28 md:pt-36 pb-10 bg-[#ffde59]">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <h1 className={`${fraunces.className} text-4xl md:text-6xl font-bold tracking-tight`}>Your Orders</h1>
            <p className="mt-4 text-lg md:text-xl text-neutral-800 max-w-2xl">
              Track what you&apos;ve ordered, see delivery status, and quickly
              find details for support or re-ordering.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Orders list (placeholder) */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/70 p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h2 className={`${fraunces.className} text-2xl md:text-3xl font-semibold`}>Order history</h2>
                  <p className="text-sm text-neutral-600 mt-1">
                    When you place an order with this account, it will appear here.
                  </p>
                </div>
                <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3 text-xs md:text-sm w-full md:w-auto">
                  <input
                    type="text"
                    placeholder="Paste your order number (e.g. OE3F9A)"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    className="flex-1 rounded-full border border-neutral-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/80 focus:border-black/80"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 rounded-full border border-neutral-800 bg-black text-[#ffde59] hover:bg-neutral-900 hover:text-[#ffde59] transition font-semibold disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {loading ? "Checking..." : "Track order"}
                  </button>
                </form>
              </div>
              {error && (
                <p className="mt-4 text-sm text-red-600 font-medium">{error}</p>
              )}

              {order && (
                <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center justify-center rounded-full bg-black text-[#ffde59] text-xs font-semibold px-3 py-1">
                        {order.status}
                      </span>
                      <p className="text-xs text-neutral-600">
                        Placed on {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="mt-2 text-sm font-semibold tracking-wide">
                      Order number: {order.orderNumber}
                    </p>
                    <p className="mt-1 text-sm text-neutral-700">
                      {order.name} · {order.email}
                    </p>
                  </div>

                  <div className="flex items-end md:items-center justify-between md:justify-end gap-6 w-full md:w-auto">
                    <div className="text-right">
                      <p className="text-xs text-neutral-500">Total</p>
                      <p className="text-lg font-semibold">
                        ৳{order.total.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
