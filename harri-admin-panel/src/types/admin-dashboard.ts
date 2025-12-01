export type OrdersPerDayPoint = {
  date: string;
  count: number;
  revenue: number;
};

export type RevenueByPaymentMethod = {
  payment_method: string | null;
  revenue: number;
};

export type OrdersByStatus = {
  status: string;
  count: number;
};

export type DashboardSummary = {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  bestSellingProduct: { id: number; title: string; total_qty: number } | null;
};

export type DashboardRecentOrder = {
  _id: string;
  name: string;
  email: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  invoice: number;
  paymentMethod: string | null;
};

export type AdminDashboardResponse = {
  success: boolean;
  summary: DashboardSummary;
  charts: {
    ordersPerDay: OrdersPerDayPoint[];
    revenueByPaymentMethod: RevenueByPaymentMethod[];
    ordersByStatus: OrdersByStatus[];
  };
  recentOrders: DashboardRecentOrder[];
};
