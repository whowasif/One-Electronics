"use client";

import React from "react";
import { Bar } from "react-chartjs-2";
import Chart from "chart.js/auto";
import { CategoryScale } from "chart.js";
import ErrorMsg from "../common/error-msg";
import { useGetAdminDashboardQuery } from "@/redux/order/orderApi";

Chart.register(CategoryScale);

const BestSellingProductsChart = () => {
  const { data, isError, isLoading } = useGetAdminDashboardQuery();

  if (isLoading) return <p className="text-sm text-textBody">Loading…</p>;
  if (isError) return <ErrorMsg msg="There was an error" />;

  const series = data?.charts?.bestSellingProducts || [];
  if (!series || series.length === 0) {
    return <p className="text-sm text-textBody">No data</p>;
  }

  const dataset = {
    labels: series.map((p) => p.name),
    datasets: [
      {
        label: "Qty",
        data: series.map((p) => p.total_qty),
        backgroundColor: "#3E97FF",
        borderColor: "#3E97FF",
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: { ticks: { precision: 0 } },
      y: { ticks: { precision: 0 } },
    },
  } as const;

  return (
    <div className="h-full w-full">
      <Bar data={dataset} options={options} />
    </div>
  );
};

export default BestSellingProductsChart;
