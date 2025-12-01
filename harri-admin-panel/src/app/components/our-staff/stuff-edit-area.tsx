"use client";
import React, { useEffect } from "react";
import StaffTables from "./staff-table";
import useStaffSubmit from "@/hooks/useStaffSubmit";
import GlobalImgUpload from "../category/global-img-upload";
import FormFieldTwo from "../brand/form-field-two";
import AdminRole from "../profile/admin-role";
import { useGetStuffQuery } from "@/redux/auth/authApi";
import Loading from "../common/loading";
import ErrorMsg from "../common/error-msg";

const EditStaffArea = ({ id }: { id: string }) => {
  const { data: stuffData, isError, isLoading } = useGetStuffQuery(id);
  const {
    setStaffImg,
    isSubmitted,
    errors,
    register,
    setRole,
    handleSubmit,
    handleSubmitEditStuff,
  } = useStaffSubmit();
  const handleChange = (value: string | number | undefined) => {
    setRole(value as string);
  };
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";

  // Pre-populate image from stuffData
  useEffect(() => {
    if (stuffData && stuffData.profile_pic) {
      setStaffImg(stuffData.profile_pic);
    }
  }, [stuffData, setStaffImg]);

  // decide to render
  let content = null;
  if (isLoading) {
    content = <Loading loading={isLoading} spinner="bar" />;
  }
  if (!stuffData && isError) {
    content = <ErrorMsg msg="There was an error" />;
  }
  if (stuffData && !isError) {
    content = (
      <div className="col-span-12 lg:col-span-4">
        <form
          onSubmit={handleSubmit((data) => handleSubmitEditStuff(data, id))}
        >
          <div className="mb-6 bg-white px-8 py-8 rounded-md">
            {/* category image upload */}
            <GlobalImgUpload
              isSubmitted={isSubmitted}
              setImage={setStaffImg}
              default_img={stuffData.profile_pic}
              baseUrl={baseUrl}
            />
            {/* category image upload */}

            <FormFieldTwo
              register={register}
              errors={errors}
              name="full_name"
              isReq={true}
              default_val={stuffData.full_name}
            />
            <FormFieldTwo
              register={register}
              errors={errors}
              name="email"
              isReq={true}
              type="email"
              default_val={stuffData.email}
            />
            <FormFieldTwo
              register={register}
              errors={errors}
              name="username"
              isReq={true}
              default_val={stuffData.username}
            />
            <FormFieldTwo
              register={register}
              errors={errors}
              name="phone"
              isReq={false}
              type="text"
              default_val={stuffData.phone || ""}
            />
            <FormFieldTwo
              register={register}
              errors={errors}
              name="password"
              isReq={false}
              type="password"
            />
            <div className="mb-5">
              <p className="mb-0 text-base text-black">Active Status</p>
              <select
                {...register('is_active', { required: false })}
                className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                defaultValue={stuffData.is_active ? "true" : "false"}
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            {/* admin role */}
            <div className="mb-6">
              <p className="mb-0 text-base text-black">Admin role</p>
              <div className="category-add-select select-bordered">
                <AdminRole
                  handleChange={handleChange}
                  default_value={stuffData.role}
                  setRole={setRole}
                />
              </div>
            </div>
            {/* Product Type */}

            <button type="submit" className="tp-btn px-7 py-2">
              Update Staff
            </button>
          </div>
        </form>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-12 gap-6">
      {content}
      <div className="col-span-12 lg:col-span-8">
        <StaffTables />
      </div>
    </div>
  );
};

export default EditStaffArea;
