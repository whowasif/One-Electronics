import { apiSlice } from "../api/apiSlice";

interface IApplication {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  cv?: string;
  application_post_id?: number;
  position?: string;
}

interface IApplicationListResponse {
  data?: IApplication[];
  applications?: IApplication[];
  success?: boolean;
  message?: string;
}

interface IApplicationResponse {
  data: IApplication;
  success?: boolean;
  message?: string;
}

export const applicationsApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getApplications: builder.query<IApplicationListResponse, { postId?: number } | void>({
      query: (arg) => {
        if (arg && arg.postId) return `/admin/applications?post_id=${arg.postId}`;
        return `/admin/applications`;
      },
      providesTags: ["Applications"],
    }),
    getApplication: builder.query<IApplicationResponse, number | string>({
      query: (id) => `/admin/applications/${id}`,
      providesTags: (result, error, id) => [{ type: "Application", id }],
    }),
    deleteApplication: builder.mutation<{ message?: string; success?: boolean }, number | string>({
      query: (id) => ({
        url: `/admin/applications/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Applications"],
    }),
  }),
});

export const {
  useGetApplicationsQuery,
  useGetApplicationQuery,
  useDeleteApplicationMutation,
} = applicationsApi;