"use client";

import React from "react";
import { useGetAdminDashboardQuery } from "@/redux/order/orderApi";
import ErrorMsg from "../common/error-msg";

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div className="flex items-center justify-between rounded-md border border-gray6 px-4 py-3">
    <span className="text-sm text-slate-600">{label}</span>
    <span className="text-lg font-semibold text-slate-800">{value}</span>
  </div>
);

const ListItem = ({ label, value }: { label: string; value: number }) => (
  <li className="flex items-center justify-between py-2 text-sm border-b last:border-b-0 border-gray6">
    <span className="truncate pr-3 text-slate-700" title={label}>{label}</span>
    <span className="text-slate-900 font-semibold">{value}</span>
  </li>
);

const WebAnalytics = () => {
  const { data, isError, isLoading } = useGetAdminDashboardQuery();
  const analytics = data?.analytics;

  if (isLoading) {
    return (
      <div className="grid grid-cols-12 gap-6 mb-6">
        <div className="bg-white p-8 col-span-12 rounded-md">
          <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-2 leading-none">Web Analytics</h3>
          <p className="text-sm text-textBody">Loading…</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="grid grid-cols-12 gap-6 mb-6">
        <div className="bg-white p-8 col-span-12 rounded-md">
          <ErrorMsg msg="Unable to load analytics" />
        </div>
      </div>
    );
  }

  if (!analytics || !analytics.enabled) {
    return (
      <div className="grid grid-cols-12 gap-6 mb-6">
        <div className="bg-white p-8 col-span-12 rounded-md">
          <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-2 leading-none">Web Analytics</h3>
          <p className="text-sm text-textBody">
            Waiting for tracking events. Ensure GA4/Pixel IDs are set and migrations have been run.
          </p>
        </div>
      </div>
    );
  }

  const topPaths = analytics.topPaths || [];
  const topProducts = analytics.topProducts || [];
  const recent = analytics.recentEvents || [];

  return (
    <div className="grid grid-cols-12 gap-6 mb-6">
      <div className="bg-white p-8 col-span-12 xl:col-span-4 rounded-md space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-0 leading-none">Traffic (7d)</h3>
        </div>
        <Stat label="Page Views" value={analytics.pageviewsLast7d} />
        <Stat label="Add to Cart" value={analytics.addToCartLast7d} />
        <Stat label="All Events" value={analytics.eventsLast7d} />
      </div>

      <div className="bg-white p-8 col-span-12 xl:col-span-4 rounded-md">
        <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-4 leading-none">Top Pages (7d)</h3>
        {topPaths.length === 0 ? (
          <p className="text-sm text-textBody">No page views logged yet.</p>
        ) : (
          <ul>
            {topPaths.map((row) => (
              <ListItem key={`${row.path}-${row.count}`} label={row.path} value={row.count} />
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white p-8 col-span-12 xl:col-span-4 rounded-md">
        <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-4 leading-none">Top Products (30d)</h3>
        {topProducts.length === 0 ? (
          <p className="text-sm text-textBody">No product views yet.</p>
        ) : (
          <ul>
            {topProducts.map((row, idx) => (
              <ListItem
                key={`${row.product_id}-${row.product_title}-${idx}`}
                label={row.product_title || row.product_sku || 'Unknown product'}
                value={row.count}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white p-8 col-span-12 rounded-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-0 leading-none">Recent Events</h3>
          <span className="text-xs text-textBody">Last 10</span>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-textBody">No events captured yet.</p>
        ) : (
          <div className="overflow-scroll 2xl:overflow-visible">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray6 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="py-2 pr-4">Event</th>
                  <th className="py-2 pr-4">Path</th>
                  <th className="py-2 pr-4">Referrer</th>
                  <th className="py-2 pr-2 text-right">When</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((row, idx) => (
                  <tr key={`${row.event_type}-${row.created_at}-${idx}`} className="border-b border-gray6 last:border-0">
                    <td className="py-2 pr-4 font-semibold text-slate-800">{row.event_type}</td>
                    <td className="py-2 pr-4 text-slate-700 truncate max-w-[220px]" title={row.path || ''}>{row.path || '—'}</td>
                    <td className="py-2 pr-4 text-slate-600 truncate max-w-[220px]" title={row.referrer || ''}>{row.referrer || '—'}</td>
                    <td className="py-2 pr-2 text-right text-slate-500">{new Date(row.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebAnalytics;
