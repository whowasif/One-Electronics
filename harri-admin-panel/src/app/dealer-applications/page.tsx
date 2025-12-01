"use client";

import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import ErrorMsg from "../components/common/error-msg";
import dayjs from "dayjs";
import { useGetDealerApplicationsQuery } from "@/redux/dealerApplication/dealerApplicationApi";

const DealerApplicationsPage = () => {
  const { data, isLoading, isError } = useGetDealerApplicationsQuery();

  let content = null;

  if (isLoading) content = <h2>Loading...</h2>;
  else if (isError || !data?.success) content = <ErrorMsg msg="There was an error" />;
  else if (data.data.length === 0) content = <ErrorMsg msg="No dealer applications found" />;
  else {
    content = (
      <div className="bg-white rounded-md shadow-xs p-6 overflow-x-auto">
        <table className="min-w-[1000px] w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="border-b text-xs uppercase text-gray-500">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Phone</th>
              <th className="py-3 pr-4">Company</th>
              <th className="py-3 pr-4">Business Location</th>
              <th className="py-3 pr-4">Years in Business</th>
              <th className="py-3 pr-4">Product Interest</th>
              <th className="py-3 pr-4">Notes</th>
              <th className="py-3 pr-4">Created At</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map((item) => (
              <tr key={item.id} className="border-b last:border-0 align-top">
                <td className="py-3 pr-4 font-medium">{item.full_name}</td>
                <td className="py-3 pr-4">{item.email}</td>
                <td className="py-3 pr-4">{item.phone}</td>
                <td className="py-3 pr-4">{item.company_name}</td>
                <td className="py-3 pr-4">{item.business_location}</td>
                <td className="py-3 pr-4">{item.years_in_business}</td>
                <td className="py-3 pr-4">{item.product_interest}</td>
                <td className="py-3 pr-4 max-w-xs whitespace-pre-line">{item.message_notes}</td>
                <td className="py-3 pr-4">{dayjs(item.created_at).format("MMM D, YYYY HH:mm")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <Wrapper>
      <div className="body-content px-8 py-8 bg-slate-100">
        <Breadcrumb title="Dealer Applications" subtitle="Dealer Form" />
        <div className="mt-4">{content}</div>
      </div>
    </Wrapper>
  );
};

export default DealerApplicationsPage;
