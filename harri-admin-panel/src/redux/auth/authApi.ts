import Cookies from "js-cookie";
import { apiSlice } from "@/redux/api/apiSlice";
import { userLoggedIn } from "./authSlice";
import { IAddStuff, IAdminGetRes, IAdminLoginAdd, IAdminLoginRes, IAdminRegisterAdd, IAdminRegisterRes, IAdminUpdate, IAdminUpdateRes, IStuff } from "@/types/admin-type";

const toFormUrlEncoded = (data: Record<string, unknown>): string => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;
    params.set(key, String(value));
  }
  return params.toString();
};

export const authApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    // registerAdmin
    registerAdmin: builder.mutation<IAdminRegisterRes, IAdminRegisterAdd>({
      query: (data) => ({
        url: "admin/register",
        method: "POST",
        body: toFormUrlEncoded(data as unknown as Record<string, unknown>),
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }),

      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          const { token, ...others } = result.data;
          Cookies.set(
            "admin",
            JSON.stringify({
              accessToken: token,
              user: others
            }),
            { expires: 0.5 }
          );

          dispatch(
            userLoggedIn({
              accessToken: token,
              user: others
            })
          );
        } catch (err) {
          // do nothing
        }
      },
    }),
    // login
    loginAdmin: builder.mutation<IAdminLoginRes, IAdminLoginAdd>({
      query: (data) => ({
        url: "admin/login",
        method: "POST",
        body: toFormUrlEncoded(data as unknown as Record<string, unknown>),
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }),

      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          const { token, ...others } = result.data;
          Cookies.set(
            "admin",
            JSON.stringify({
              accessToken: token,
              user: others
            }),
            { expires: 0.5 }
          );

          dispatch(
            userLoggedIn({
              accessToken: token,
              user: others
            })
          );
        } catch (err) {
          // do nothing
        }
      },
    }),
    // reset password
    forgetPassword: builder.mutation<{message:string},{email:string}>({
      query: (data) => ({
        url: "admin/forget-password",
        method: "PATCH",
        body: data,
      }),
    }),
    // confirmForgotPassword
    adminConfirmForgotPassword: builder.mutation<{message:string},{token:string,password:string}>({
      query: (data) => ({
        url: "admin/confirm-forget-password",
        method: "PATCH",
        body: data,
      }),
    }),
    // change password (Laravel: POST /api/admin/change-password with current/new)
    adminChangePassword: builder.mutation<{ message: string }, { email: string; oldPass: string; newPass: string }>({
      query: (data) => ({
        url: "admin/change-password",
        method: "POST",
        body: {
          current_password: data.oldPass,
          new_password: data.newPass
        },
      }),
    }),
    // update profile (Laravel: PATCH /api/admin/profile, token identifies user)
    updateProfile: builder.mutation<{ _id:number; username:string; name:string; email:string; phone:string; image:string; role:string; last_login:string; created_at:string }, { name?: string; email?: string; phone?: string; username?: string; role?: string; image?: string }>({
      query: (data) => ({
        url: "admin/profile",
        method: "PATCH",
        body: data,
      }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          // keep existing token from cookie
          const cookieStr = Cookies.get("admin");
          let accessToken = "";
            if(cookieStr){
              try { accessToken = JSON.parse(cookieStr).accessToken; } catch {}
            }
          Cookies.set("admin", JSON.stringify({ accessToken, user: result.data }), { expires:0.5 });
          dispatch(userLoggedIn({ accessToken, user: result.data }));
        } catch (err) { /* ignore */ }
      },
      invalidatesTags:["AllStaff"]
    }),
    addStaff: builder.mutation<{ message: string; data: IStuff }, IAddStuff>({
      query: (data) => ({
        url: "admin/add",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AllStaff"]
    }),
    // get all categories
    getAllStaff: builder.query<IAdminGetRes, void>({
      query: () => `/admin/all`,
      providesTags: ["AllStaff"],
      keepUnusedDataFor: 600,
    }),
    // delete category
    deleteStaff: builder.mutation<{ message: string }, string>({
      query(id: string) {
        return {
          url: `/admin/${id}`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["AllStaff"],
    }),
    // get single product
    getStuff: builder.query<IStuff, string>({
      query: (id) => `/admin/get/${id}`,
      providesTags: ['Stuff']
    }),
    updateStaff: builder.mutation<{ message: string; data: IStuff }, { id: string; data: Partial<IAddStuff> }>({
      query: ({ id, data }) => ({
        url: `/admin/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["AllStaff", "Stuff"],
    }),
  }),
});

export const {
  useLoginAdminMutation,
  useRegisterAdminMutation,
  useForgetPasswordMutation,
  useAdminConfirmForgotPasswordMutation,
  useAdminChangePasswordMutation,
  useUpdateProfileMutation,
  useGetAllStaffQuery,
  useAddStaffMutation,
  useDeleteStaffMutation,
  useGetStuffQuery,
  useUpdateStaffMutation,
} = authApi;
