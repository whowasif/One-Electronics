import { apiSlice } from "../api/apiSlice";

export const messageApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMessages: builder.query({
      query: () => `/messages`,
      providesTags: ["Messages"],
    }),
    updateMessage: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/messages/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Messages"],
    }),
    deleteMessage: builder.mutation({
      query: (id) => ({
        url: `/admin/messages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Messages"],
    }),
  }),
});

export const {
  useGetMessagesQuery,
  useUpdateMessageMutation,
  useDeleteMessageMutation,
} = messageApi;
