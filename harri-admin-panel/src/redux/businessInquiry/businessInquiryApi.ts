import { apiSlice } from "../api/apiSlice";

export interface BusinessInquiry {
  id: number;
  full_name: string;
  organization: string | null;
  email: string;
  phone: string | null;
  project_type: string | null;
  budget_range: string | null;
  timeline: string | null;
  message_project_detail: string | null;
  created_at: string;
}

export const businessInquiryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getBusinessInquiries: builder.query<{ success: boolean; data: BusinessInquiry[] }, void>({
      query: () => "/admin/business-inquiries",
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useGetBusinessInquiriesQuery } = businessInquiryApi;
