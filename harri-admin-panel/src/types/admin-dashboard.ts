export type OrdersPerDayPoint = {
  date: string;
  count: number;
  revenue: number;
};

export type RevenueByPaymentMethod = {
  payment_method: string | null;
  revenue: number;
};

export type BestSellingProductPoint = {
  id: number;
  name: string;
  total_qty: number;
};

export type OrdersByStatus = {
  status: string;
  count: number;
};

export type DashboardSummary = {
  totalRevenue: number;
  deliveredRevenue?: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  totalProducts?: number;
  totalStockUnits?: number;
  bestSellingProduct: { id: number; title: string; total_qty: number } | null;
};

export type ProductsByCategoryPoint = {
  category_id: number;
  category_name: string;
  product_count: number;
  stock_units?: number;
};

export type StockByProductPoint = {
  id: number;
  name: string;
  stock: number;
  category_name: string;
};

export type AnalyticsTopPath = {
  path: string;
  count: number;
};

export type AnalyticsTopProduct = {
  product_id: string | null;
  product_title: string | null;
  product_sku: string | null;
  count: number;
};

export type AnalyticsEventRow = {
  event_type: string;
  path: string | null;
  referrer: string | null;
  created_at: string;
};

export type AnalyticsSummary = {
  enabled: boolean;
  eventsLast7d: number;
  pageviewsLast7d: number;
  addToCartLast7d: number;
  topPaths: AnalyticsTopPath[];
  topProducts: AnalyticsTopProduct[];
  recentEvents: AnalyticsEventRow[];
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
  catalog?: {
    productsByCategory: ProductsByCategoryPoint[];
    stockByProduct: StockByProductPoint[];
  };
  charts: {
    ordersPerDay: OrdersPerDayPoint[];
    revenueByPaymentMethod: RevenueByPaymentMethod[];
    ordersByStatus: OrdersByStatus[];
    bestSellingProducts?: BestSellingProductPoint[];
  };
  analytics?: AnalyticsSummary;
  recentOrders: DashboardRecentOrder[];
};
