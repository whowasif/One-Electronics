import { apiSlice } from "../api/apiSlice";

interface IBlog {
  id: number;
  blog_type?: string;
  date?: string;
  duration?: string;
  picture?: string | null;
  title: string;
  full_blog?: string;
  short_details?: string;
  featured?: number | boolean;
}

interface IBlogListResponse {
  data?: IBlog[];
  blogs?: IBlog[];
  success?: boolean;
  message?: string;
}

interface IBlogResponse {
  data: IBlog;
  success?: boolean;
  message?: string;
}

interface IBlogMutationResponse {
  success?: boolean;
  message?: string;
  data?: IBlog;
}

export const blogApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getBlogs: builder.query<IBlogListResponse, void>({
      query: () => `/blog`,
      providesTags: ["Blogs"],
      transformResponse: (response: any) => response,
    }),
    getBlog: builder.query<IBlogResponse, number | string>({
      query: (id) => `/blogs/${id}`,
      providesTags: (result, error, id) => [{ type: "Blog", id }],
    }),
    addBlog: builder.mutation<IBlogMutationResponse, Partial<IBlog>>({
      query: (data) => ({
        url: `/admin/blog`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Blogs"],
    }),
    updateBlog: builder.mutation<IBlogMutationResponse, { id: number | string; data: Partial<IBlog> }>({
      query: ({ id, data }) => ({
        url: `/admin/blog/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (result, error, arg) => ["Blogs", { type: "Blog", id: arg.id }],
    }),
    deleteBlog: builder.mutation<{ message?: string; success?: boolean }, number | string>({
      query: (id) => ({
        url: `/admin/blog/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Blogs"],
    }),
  }),
});

export const {
  useGetBlogsQuery,
  useGetBlogQuery,
  useAddBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
} = blogApi;