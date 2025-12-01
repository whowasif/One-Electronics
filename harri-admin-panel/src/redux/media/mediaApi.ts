import { apiSlice } from "../api/apiSlice";

interface IMedia {
  id: number;
  media_type?: string;
  date?: string;
  title: string;
  short_details?: string;
  full_news?: string;
  featured?: number | boolean;
  image?: string | null;
}

interface IMediaListResponse {
  data?: IMedia[];
  media?: IMedia[];
  success?: boolean;
  message?: string;
}

interface IMediaResponse {
  data: IMedia;
  success?: boolean;
  message?: string;
}

export const mediaApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMediaItems: builder.query<IMediaListResponse, void>({
      query: () => `/media`,
      providesTags: ["MediaItems"],
    }),
    getMediaItem: builder.query<IMediaResponse, number | string>({
      query: (id) => `/media/${id}`,
      providesTags: (result, error, id) => [{ type: "MediaItem", id }],
    }),
    addMediaItem: builder.mutation<any, Partial<IMedia>>({
      query: (data) => ({
        url: `/admin/media`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["MediaItems"],
    }),
    updateMediaItem: builder.mutation<any, { id: number | string; data: Partial<IMedia> }>({
      query: ({ id, data }) => ({
        url: `/admin/media/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (result, error, arg) => ["MediaItems", { type: "MediaItem", id: arg.id }],
    }),
    deleteMediaItem: builder.mutation<any, number | string>({
      query: (id) => ({
        url: `/admin/media/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["MediaItems"],
    }),
  }),
});

export const {
  useGetMediaItemsQuery,
  useGetMediaItemQuery,
  useAddMediaItemMutation,
  useUpdateMediaItemMutation,
  useDeleteMediaItemMutation,
} = mediaApi;