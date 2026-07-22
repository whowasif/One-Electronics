import { apiSlice } from "../api/apiSlice";
import {
  IOrderAmounts,
  ISalesReport,
  IMostSellingCategory,
  IDashboardRecentOrders,
  IGetAllOrdersRes,
  IUpdateStatusOrderRes,
  Order,
} from "@/types/order-amount-type";
import { AdminDashboardResponse } from "@/types/admin-dashboard";

export const authApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    // getUserOrders
    getAdminDashboard: builder.query<AdminDashboardResponse, void>({
      query: () => `/dashboard`,
      providesTags: ["AdminDashboard"],
      keepUnusedDataFor: 60,  // Reduced cache time to get fresh data more often
    }),
    // legacy endpoints (still used by some components); to be removed
    getDashboardAmount: builder.query<IOrderAmounts, void>({
      query: () => `/user-order/dashboard-amount`,
      providesTags: ["DashboardAmount"],
      keepUnusedDataFor: 600,
    }),
    // get sales report
    getSalesReport: builder.query<ISalesReport, void>({
      query: () => `/user-order/sales-report`,
      providesTags: ["DashboardSalesReport"],
      keepUnusedDataFor: 600,
    }),
    // get selling category
    getMostSellingCategory: builder.query<IMostSellingCategory, void>({
      query: () => `/user-order/most-selling-category`,
      providesTags: ["DashboardMostSellingCategory"],
      keepUnusedDataFor: 600,
    }),
    // get recent orders
    getRecentOrders: builder.query<IDashboardRecentOrders, void>({
      query: () => `/user-order/dashboard-recent-order`,
      providesTags: ["DashboardRecentOrders"],
      keepUnusedDataFor: 600,
    }),
    // get all orders (optionally with filters via query params)
    getAllOrders: builder.query<IGetAllOrdersRes, Record<string, any> | void>({
      query: (params) => {
        const qs = params
          ? `?${new URLSearchParams(
              Object.entries(params).reduce((acc: Record<string, string>, [k, v]) => {
                if (v === undefined || v === null || v === "") return acc;
                acc[k] = String(v);
                return acc;
              }, {})
            ).toString()}`
          : "";
        return `/order/orders${qs}`;
      },
      providesTags: ["AllOrders"],
      keepUnusedDataFor: 600,
    }),
    // get single order
    getSingleOrder: builder.query<Order, string>({
      query: (id) => `/order/${id}`,
      keepUnusedDataFor: 600,
    }),
    // update single order status
    updateStatus: builder.mutation<IUpdateStatusOrderRes, { id: string, status: { status: string } }>({
      query({ id, status }) {
        return {
          url: `/order/update-status/${id}`,
          method: "PATCH",
          body: status,
        };
      },
      invalidatesTags: ["AllOrders","DashboardRecentOrders"],
    }),
    // bulk update status
    bulkUpdateStatus: builder.mutation<IUpdateStatusOrderRes, { ids: string[]; status: string }>({
      query({ ids, status }) {
        return {
          url: `/order/bulk-status`,
          method: "PATCH",
          body: { ids: ids.map((v) => Number(v)), status },
        };
      },
      invalidatesTags: ["AllOrders","DashboardRecentOrders"],
    }),
    // bulk delete orders
    bulkDeleteOrders: builder.mutation<IUpdateStatusOrderRes, { ids: string[] }>({
      query({ ids }) {
        return {
          url: `/order/bulk-delete`,
          method: "DELETE",
          body: { ids: ids.map((v) => Number(v)) },
        };
      },
      invalidatesTags: ["AllOrders","DashboardRecentOrders"],
    }),
  }),
});

export const {
  useGetAdminDashboardQuery,
  useGetDashboardAmountQuery,
  useGetSalesReportQuery,
  useGetMostSellingCategoryQuery,
  useGetRecentOrdersQuery,
  useGetAllOrdersQuery,
  useUpdateStatusMutation,
  useGetSingleOrderQuery,
  useBulkUpdateStatusMutation,
  useBulkDeleteOrdersMutation,
} = authApi;
