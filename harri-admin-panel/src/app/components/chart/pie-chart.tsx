import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
// internal
import { useGetAdminDashboardQuery } from "@/redux/order/orderApi";
import ErrorMsg from "../common/error-msg";

ChartJS.register(ArcElement, Tooltip, Legend);

const PieChart = () => {
  const { data, isError, isLoading } = useGetAdminDashboardQuery();

  // decide what to render
  let content = null;

  if (isLoading) {
    content = <h2>Loading....</h2>;
  }
  if (!isLoading && isError) {
    content = <ErrorMsg msg="There was an error" />;
  }

  if (!isLoading && !isError && data?.charts?.revenueByPaymentMethod) {
    const labels = data.charts.revenueByPaymentMethod.map((r) => r.payment_method ?? 'Unknown');
    const values = data.charts.revenueByPaymentMethod.map((r) => r.revenue);
    const dataset = {
      labels,
      datasets: [
        {
          label: 'Revenue',
          data: values,
          backgroundColor: ["#50CD89", "#F1416C", "#3E97FF", "#ff9800", "#8B5CF6", "#06B6D4"],
          borderColor: ["#50CD89", "#F1416C", "#3E97FF", "#ff9800", "#8B5CF6", "#06B6D4"],
          borderWidth: 1,
        },
      ],
    };

    content = (
      <div className="mx-auto md:!w-[240px] md:!h-[240px] 2xl:!w-[360px] 2xl:!h-[380px]">
        <Pie data={dataset} />
      </div>
    );
  }

  return <div className="md:h-[252px] 2xl:h-[454px] w-full">{content}</div>;
};

export default PieChart;
