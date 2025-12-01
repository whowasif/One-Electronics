"use client";
import { useAdminChangePasswordMutation } from "@/redux/auth/authApi";
import React from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import ErrorMsg from "../common/error-msg";
import { notifyError, notifySuccess } from "@/utils/toast";

// schema
const schema = Yup.object().shape({
  password: Yup.string().required("Current password is required").min(6, "Password must be at least 6 characters").label("Current Password"),
  newPassword: Yup.string().required("New password is required").min(6, "Password must be at least 6 characters").label("New Password"),
  confirmPassword: Yup.string()
    .required("Please confirm your password")
    .oneOf([Yup.ref("newPassword"), undefined], "Passwords must match")
    .label("Confirm Password"),
});

const ProfileChangePass = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [changePassword, { isLoading }] = useAdminChangePasswordMutation();
  
  // react hook form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  // on submit
  const onSubmit = async (data: { password: string; newPassword: string }) => {
    if (!user) {
      return notifyError("User not authenticated");
    }

    try {
      const res = await changePassword({
        email: user.email,
        oldPass: data.password,
        newPass: data.newPassword,
      });

      if ("error" in res) {
        if ("data" in res.error) {
          const errorData = res.error.data as { message?: string };
          if (typeof errorData.message === "string") {
            return notifyError(errorData.message);
          }
        }
        return notifyError("Failed to change password");
      } else {
        notifySuccess("Password changed successfully");
        reset();
      }
    } catch (err) {
      notifyError("An error occurred while changing password");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-5">
        <label className="mb-2 block text-base text-black font-medium">
          Current Password <span className="text-red-500">*</span>
        </label>
        <input
          {...register("password")}
          className="input w-full h-[49px] rounded-md border border-gray6 px-6 text-base text-black focus:border-theme focus:outline-none"
          type="password"
          placeholder="Enter current password"
        />
        <ErrorMsg msg={errors.password?.message as string} />
      </div>

      <div className="mb-5">
        <label className="mb-2 block text-base text-black font-medium">
          New Password <span className="text-red-500">*</span>
        </label>
        <input
          {...register("newPassword")}
          className="input w-full h-[49px] rounded-md border border-gray6 px-6 text-base text-black focus:border-theme focus:outline-none"
          type="password"
          placeholder="Enter new password (min 6 characters)"
        />
        <ErrorMsg msg={errors.newPassword?.message as string} />
      </div>

      <div className="mb-5">
        <label className="mb-2 block text-base text-black font-medium">
          Confirm Password <span className="text-red-500">*</span>
        </label>
        <input
          {...register("confirmPassword")}
          className="input w-full h-[49px] rounded-md border border-gray6 px-6 text-base text-black focus:border-theme focus:outline-none"
          type="password"
          placeholder="Confirm new password"
        />
        <ErrorMsg msg={errors.confirmPassword?.message as string} />
      </div>

      <div className="text-end mt-5">
        <button 
          type="submit"
          disabled={isLoading}
          className="tp-btn px-10 py-2 bg-theme text-white rounded-md hover:bg-theme-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Updating..." : "Change Password"}
        </button>
      </div>
    </form>
  );
};

export default ProfileChangePass;
