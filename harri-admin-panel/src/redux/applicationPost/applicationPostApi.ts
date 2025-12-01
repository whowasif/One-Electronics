import { apiSlice } from "../api/apiSlice";

interface IApplicationPost {
  id: number;
  position?: string;
  title: string;
  short_details?: string;
  location?: string;
  job_type?: string;
}

interface IApplicationPostListResponse {
  data?: IApplicationPost[];
  posts?: IApplicationPost[];
  success?: boolean;
  message?: string;
}

interface IApplicationPostResponse {
  data: IApplicationPost;
  success?: boolean;
  message?: string;
}

export const applicationPostApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getApplicationPosts: builder.query<IApplicationPostListResponse, void>({
      query: () => `/admin/application-posts`,
      providesTags: ["ApplicationPosts"],
    }),
    getApplicationPost: builder.query<IApplicationPostResponse, number | string>({
      query: (id) => `/admin/application-posts/${id}`,
      providesTags: (result, error, id) => [{ type: "ApplicationPost", id }],
    }),
    addApplicationPost: builder.mutation<any, Partial<IApplicationPost>>({
      query: (data) => ({
        url: `/admin/application-posts`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["ApplicationPosts"],
    }),
    updateApplicationPost: builder.mutation<any, { id: number | string; data: Partial<IApplicationPost> }>({
      query: ({ id, data }) => ({
        url: `/admin/application-posts/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (result, error, arg) => ["ApplicationPosts", { type: "ApplicationPost", id: arg.id }],
    }),
    deleteApplicationPost: builder.mutation<any, number | string>({
      query: (id) => ({
        url: `/admin/application-posts/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ApplicationPosts"],
    }),
  }),
});

export const {
  useGetApplicationPostsQuery,
  useGetApplicationPostQuery,
  useAddApplicationPostMutation,
  useUpdateApplicationPostMutation,
  useDeleteApplicationPostMutation,
} = applicationPostApi;