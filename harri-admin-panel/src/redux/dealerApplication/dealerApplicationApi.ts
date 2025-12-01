import { apiSlice } from "../api/apiSlice";

export interface DealerApplication {
  id: number;
  full_name: string;
  company_name: string | null;
  email: string;
  phone: string | null;
  business_location: string | null;
  years_in_business: string | null;
  product_interest: string | null;
  message_notes: string | null;
  created_at: string;
}

export const dealerApplicationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDealerApplications: builder.query<{ success: boolean; data: DealerApplication[] }, void>({
      query: () => "/admin/dealer-applications",
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useGetDealerApplicationsQuery } = dealerApplicationApi;
