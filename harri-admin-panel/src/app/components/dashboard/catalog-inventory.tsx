"use client";

import React from "react";
import ErrorMsg from "../common/error-msg";
import { useGetAdminDashboardQuery } from "@/redux/order/orderApi";

const CatalogInventory = () => {
  const { data, isError, isLoading } = useGetAdminDashboardQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-12 gap-6 mb-6">
        <div className="bg-white p-8 col-span-12 rounded-md">
          <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-0 leading-none">
            Inventory
          </h3>
          <p className="mt-3 text-sm text-textBody">Loading…</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="grid grid-cols-12 gap-6 mb-6">
        <div className="bg-white p-8 col-span-12 rounded-md">
          <ErrorMsg msg="There was an error" />
        </div>
      </div>
    );
  }

  const productsByCategory = data?.catalog?.productsByCategory || [];
  const stockByProduct = data?.catalog?.stockByProduct || [];

  return (
    <div className="grid grid-cols-12 gap-6 mb-6">
      <div className="bg-white p-8 col-span-12 xl:col-span-6 rounded-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-0 leading-none">
            Products By Category
          </h3>
        </div>

        <div className="overflow-scroll 2xl:overflow-visible">
          <div className="w-[520px] 2xl:w-full">
            <table className="w-full text-base text-left text-gray-500">
              <thead className="bg-white">
                <tr className="border-b border-gray6 text-tiny">
                  <th className="px-3 py-3 text-tiny text-text2 uppercase font-semibold">
                    Category
                  </th>
                  <th className="px-3 py-3 text-tiny text-text2 uppercase font-semibold text-end">
                    Products
                  </th>
                  <th className="px-3 py-3 text-tiny text-text2 uppercase font-semibold text-end">
                    Stock
                  </th>
                </tr>
              </thead>
              <tbody>
                {productsByCategory.length === 0 ? (
                  <tr className="bg-white border-b border-gray6 last:border-0 text-start">
                    <td className="px-3 py-4 text-sm" colSpan={3}>
                      No data
                    </td>
                  </tr>
                ) : (
                  productsByCategory.map((row) => (
                    <tr
                      key={`${row.category_id}-${row.category_name}`}
                      className="bg-white border-b border-gray6 last:border-0 text-start"
                    >
                      <td className="px-3 py-3 text-sm text-slate-700">
                        {row.category_name}
                      </td>
                      <td className="px-3 py-3 text-sm text-slate-700 text-end">
                        {row.product_count}
                      </td>
                      <td className="px-3 py-3 text-sm text-slate-700 text-end">
                        {(row as any).stock_units ?? 0}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 col-span-12 xl:col-span-6 rounded-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-medium tracking-wide text-slate-700 text-lg mb-0 leading-none">
            Product Stock (Lowest)
          </h3>
          <span className="text-xs text-textBody">Top 10</span>
        </div>

        <div className="overflow-scroll 2xl:overflow-visible">
          <div className="w-[680px] 2xl:w-full">
            <table className="w-full text-base text-left text-gray-500">
              <thead className="bg-white">
                <tr className="border-b border-gray6 text-tiny">
                  <th className="px-3 py-3 text-tiny text-text2 uppercase font-semibold">
                    Product
                  </th>
                  <th className="px-3 py-3 text-tiny text-text2 uppercase font-semibold">
                    Category
                  </th>
                  <th className="px-3 py-3 text-tiny text-text2 uppercase font-semibold text-end">
                    Stock
                  </th>
                </tr>
              </thead>
              <tbody>
                {stockByProduct.length === 0 ? (
                  <tr className="bg-white border-b border-gray6 last:border-0 text-start">
                    <td className="px-3 py-4 text-sm" colSpan={3}>
                      No data
                    </td>
                  </tr>
                ) : (
                  stockByProduct.map((row) => (
                    <tr
                      key={row.id}
                      className="bg-white border-b border-gray6 last:border-0 text-start"
                    >
                      <td className="px-3 py-3 text-sm text-slate-700">
                        {row.name}
                      </td>
                      <td className="px-3 py-3 text-sm text-slate-700">
                        {row.category_name}
                      </td>
                      <td className="px-3 py-3 text-sm text-slate-700 text-end">
                        {row.stock}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CatalogInventory;
