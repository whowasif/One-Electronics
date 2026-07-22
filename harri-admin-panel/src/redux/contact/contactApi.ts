import { apiSlice } from "../api/apiSlice";

interface IContactInfo {
  id?: number;
  // Legacy/simple fields (public site)
  phone?: string;
  email?: string;
  address?: string;
  map_embed?: string;

  // Admin contact settings (used in ContactManagement)
  head_quarter?: string;
  factory?: string;
  emails?: string;
  phones?: string;
  business_hours?: string;
  address_coordinate?: string;
  insta?: string;
  fb?: string;
  youtube?: string;
  linkedin?: string;
  whatsapp?: string;
}

interface IMessage {
  id: number;
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  created_at?: string;
}

interface IContactResponse { data?: IContactInfo; success?: boolean; message?: string; }
interface IMessageListResponse { data?: IMessage[]; messages?: IMessage[]; success?: boolean; }

export const contactApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getContactInfo: builder.query<IContactResponse, void>({
      query: () => `/contact`,
      providesTags: ["ContactInfo"],
    }),
    upsertContactInfo: builder.mutation<any, Partial<IContactInfo>>({
      query: (data) => ({
        url: `/admin/contact/upsert`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["ContactInfo"],
    }),
    getMessages: builder.query<IMessageListResponse, void>({
      query: () => `/messages`,
      providesTags: ["Messages"],
    }),
    deleteMessage: builder.mutation<{ message?: string; success?: boolean }, number | string>({
      query: (id) => ({
        url: `/admin/messages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Messages"],
    }),
  }),
});

export const {
  useGetContactInfoQuery,
  useUpsertContactInfoMutation,
  useGetMessagesQuery,
  useDeleteMessageMutation,
} = contactApi;