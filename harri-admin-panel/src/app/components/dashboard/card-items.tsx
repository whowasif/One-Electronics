"use client";
import React from "react";
import { MonthSales, Received, Sales, TotalOrders, Products } from "@/svg";
import { useGetAdminDashboardQuery } from "@/redux/order/orderApi";
import ErrorMsg from "../common/error-msg";

type IPropType = {
  title: string;
  amount: number | string;
  cash?: number;
  card?: number;
  icon: React.ReactNode;
  clr: string;
  clr2: string;
};

function CardItem({ title, amount,icon, clr2 }: IPropType) {
  return (
    <div className="widget-item bg-white p-6 flex justify-between rounded-md">
      <div>
        <h4 className="text-xl font-semibold text-slate-700 mb-1 leading-none">
          {amount}
        </h4>
        <p className="text-tiny leading-4">{title}</p>
      </div>
      <div>
        <span
          className={`text-lg text-white rounded-full flex items-center justify-center h-12 w-12 shrink-0 ${clr2}`}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}

const CardItems = () => {
  const { data, isError, isLoading } = useGetAdminDashboardQuery();

  // decide what to render
  let content = null;

  if (isLoading) {
    content = <h2>Loading....</h2>;
  }
  if (!isLoading && isError) {
    content = <ErrorMsg msg="There was an error" />;
  }

  if (!isLoading && !isError) {
    const deliveredSales = data?.summary.deliveredRevenue ?? data?.summary.totalRevenue ?? 0;
    content = (
      <>
        <CardItem
          title="Delivered Sales"
          amount={deliveredSales.toFixed(2)}
          icon={<Sales />}
          clr=""
          clr2="bg-success"
        />
        <CardItem
          title="Total Orders"
          amount={data?.summary.totalOrders ?? 0}
          icon={<TotalOrders />}
          clr="text-purple bg-purple/10"
          clr2="bg-purple"
        />
        <CardItem
          title="Pending Orders"
          amount={data?.summary.pendingOrders ?? 0}
          icon={<MonthSales />}
          clr="text-info bg-info/10"
          clr2="bg-info"
        />
        <CardItem
          title="Total Products"
          amount={data?.summary.totalProducts ?? 0}
          icon={<Products />}
          clr=""
          clr2="bg-slate-700"
        />
        <CardItem
          title="Total Stock Units"
          amount={data?.summary.totalStockUnits ?? 0}
          icon={<Products />}
          clr=""
          clr2="bg-slate-500"
        />
        <CardItem
          title="Customers"
          amount={data?.summary.totalCustomers ?? 0}
          icon={<Received />}
          clr="text-warning bg-warning/10"
          clr2="bg-warning"
        />
      </>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-6 mb-6">
      {content}
    </div>
  );
};

export default CardItems;
