"use client";

import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import ErrorMsg from "../components/common/error-msg";
import dayjs from "dayjs";
import { useGetBusinessInquiriesQuery } from "@/redux/businessInquiry/businessInquiryApi";

const BusinessInquiriesPage = () => {
  const { data, isLoading, isError } = useGetBusinessInquiriesQuery();

  let content = null;

  if (isLoading) content = <h2>Loading...</h2>;
  else if (isError || !data?.success) content = <ErrorMsg msg="There was an error" />;
  else if (data.data.length === 0) content = <ErrorMsg msg="No inquiries found" />;
  else {
    content = (
      <div className="bg-white rounded-md shadow-xs p-6 overflow-x-auto">
        <table className="min-w-[900px] w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="border-b text-xs uppercase text-gray-500">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Organization</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Phone</th>
              <th className="py-3 pr-4">Project Type</th>
              <th className="py-3 pr-4">Budget</th>
              <th className="py-3 pr-4">Timeline</th>
              <th className="py-3 pr-4">Message / Details</th>
              <th className="py-3 pr-4">Created At</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map((item) => (
              <tr key={item.id} className="border-b last:border-0 align-top">
                <td className="py-3 pr-4 font-medium">{item.full_name}</td>
                <td className="py-3 pr-4">{item.organization}</td>
                <td className="py-3 pr-4">{item.email}</td>
                <td className="py-3 pr-4">{item.phone}</td>
                <td className="py-3 pr-4">{item.project_type}</td>
                <td className="py-3 pr-4">{item.budget_range}</td>
                <td className="py-3 pr-4">{item.timeline}</td>
                <td className="py-3 pr-4 max-w-xs whitespace-pre-line">{item.message_project_detail}</td>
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
        <Breadcrumb title="Business Inquiries" subtitle="Business & Corporate" />
        <div className="mt-4">{content}</div>
      </div>
    </Wrapper>
  );
};

export default BusinessInquiriesPage;
