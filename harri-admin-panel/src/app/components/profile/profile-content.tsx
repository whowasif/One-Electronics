"use client";
import { useForm } from "react-hook-form";
import React, { useEffect, useState } from "react";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import ProfileChangePass from "./profile-change-pass";
import { notifyError, notifySuccess } from "@/utils/toast";
import AdminRole from "./admin-role";

// prop type
type IPropType = {
  pendingFile: File | null;
  clearPending: () => void;
  updateProfile: any;
};

const ProfileContent = ({ pendingFile, clearPending, updateProfile }: IPropType) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [adminRole, setAdminRole] = useState<string>(user?.role || "");
  const [saving, setSaving] = useState(false);
  const isSuperAdmin = (user?.role || "") === "superadmin";

  // react hook form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      username: user?.username || "",
    }
  });

  // Update form when user data changes
  useEffect(() => {
    if (user) {
      setValue("name", user.name || "");
      setValue("email", user.email || "");
      setValue("phone", user.phone || "");
      setValue("username", user.username || "");
      setAdminRole(user.role || "");
    }
  }, [user, setValue]);

  // onSubmit
  const onSubmit = async (formData: {
    email?: string;
    name?: string;
    phone?: string;
    username?: string;
  }) => {
    try {
      setSaving(true);
      const payload: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        username: formData.username,
      };

      if (isSuperAdmin) {
        payload.role = adminRole;
      }

      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      // If a new profile image is selected, delete previous (if any) and upload new
      if (pendingFile) {
        // Delete previous image from Cloudinary (best-effort)
        const extractPublicId = (url?: string) => {
          if (!url) return undefined;
          try {
            const m = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
            return m?.[1];
          } catch { return undefined; }
        };
        const prevPublicId = extractPublicId(user?.image);
        try {
          if (prevPublicId) {
            await fetch(`${baseUrl}/cloudinary/delete`, {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ public_id: prevPublicId })
            });
          }
        } catch { /* ignore best-effort delete */ }

        // Upload new image now
        const fd = new FormData();
        fd.append("file", pendingFile);
        const up = await fetch(`${baseUrl}/cloudinary/upload`, { method: "POST", body: fd });
        if (!up.ok) throw new Error(await up.text());
        const j = await up.json();
        payload.image = j.url;
      }

      const res = await updateProfile(payload);

      if ("error" in res) {
        if ("data" in res.error) {
          const errorData = res.error.data as { message?: string };
          if (typeof errorData.message === "string") {
            notifyError(errorData.message);
            return;
          }
        }
        notifyError("Failed to update profile");
      } else {
        notifySuccess("Profile updated successfully");
        // Clear pending file & preview after success
        clearPending();
      }
    } catch (err) {
      notifyError("An error occurred while updating profile");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (value: string | number | undefined) => {
    setAdminRole(value as string);
  };

  return (
    <>
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 2xl:col-span-8">
          <div className="py-10 px-10 bg-white rounded-md">
            <h5 className="text-xl mb-6 font-semibold">Basic Information</h5>
            
            {/* Read-only info */}
            {user?.last_login && (
              <div className="mb-4 text-sm text-gray-600">
                <p>Last login: {new Date(user.last_login).toLocaleString()}</p>
                {user?.created_at && (
                  <p>Account created: {new Date(user.created_at).toLocaleDateString()}</p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="mb-5">
                  <label className="mb-2 block text-base text-black font-medium">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("name", { 
                      required: "Full name is required",
                      minLength: { value: 2, message: "Name must be at least 2 characters" }
                    })}
                    className="input w-full h-[49px] rounded-md border border-gray6 px-6 text-base text-black focus:border-theme focus:outline-none"
                    type="text"
                    placeholder="Enter your full name"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
                  )}
                </div>

                <div className="mb-5">
                  <label className="mb-2 block text-base text-black font-medium">
                    Username <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("username", { 
                      required: "Username is required",
                      minLength: { value: 3, message: "Username must be at least 3 characters" }
                    })}
                    className="input w-full h-[49px] rounded-md border border-gray6 px-6 text-base text-black focus:border-theme focus:outline-none"
                    type="text"
                    placeholder="Enter username"
                  />
                  {errors.username && (
                    <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
                  )}
                </div>
              </div>

              <div className="mb-5">
                <label className="mb-2 block text-base text-black font-medium">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("email", { 
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address"
                    }
                  })}
                  className="input w-full h-[49px] rounded-md border border-gray6 px-6 text-base text-black focus:border-theme focus:outline-none"
                  type="email"
                  placeholder="Enter email address"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="mb-5">
                  <label className="mb-2 block text-base text-black font-medium">Phone</label>
                  <input
                    {...register("phone")}
                    className="input w-full h-[49px] rounded-md border border-gray6 px-6 text-base text-black focus:border-theme focus:outline-none"
                    type="text"
                    placeholder="Enter phone number (optional)"
                  />
                </div>

                <div className="mb-5 profile-gender-select select-bordered">
                  <label className="mb-2 block text-base text-black font-medium">Role</label>
                  <AdminRole 
                    handleChange={handleChange} 
                    setRole={setAdminRole} 
                    default_value={adminRole}
                    disabled={!isSuperAdmin}
                  />
                </div>
              </div>

              <div className="text-end mt-5">
                <button 
                  type="submit"
                  disabled={saving}
                  className="tp-btn px-10 py-2 bg-theme text-white rounded-md hover:bg-theme-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-span-12 2xl:col-span-4">
          <div className="py-10 px-10 bg-white rounded-md">
            <h5 className="text-xl mb-6 font-semibold">Security</h5>
            {/* change password start */}
            <ProfileChangePass />
            {/* change password end */}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileContent;
