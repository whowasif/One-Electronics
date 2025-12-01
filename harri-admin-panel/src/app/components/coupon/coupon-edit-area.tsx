"use client";
import React from "react";
import CouponTable from "./coupon-table";
import useCouponSubmit from "@/hooks/useCouponSubmit";
import { useGetCouponQuery } from "@/redux/coupon/couponApi";
import Loading from "../common/loading";
import ErrorMsg from "../common/error-msg";
import CouponFormField from "../brand/form-field-two";

const CouponEditArea = ({ id }: { id: string }) => {
  const {
    errors,
    handleSubmit,
    isSubmitted,
    register,
    setIsSubmitted,
    setOpenSidebar,
    control,
    handleSubmitEditCoupon,
  } = useCouponSubmit();
  // get specific product
  const { data: coupon, isError, isLoading } = useGetCouponQuery(id);
  // decide to render
  let content = null;
  if (isLoading) {
    content = <Loading loading={isLoading} spinner="fade" />;
  }
  if (!coupon && isError) {
    content = <ErrorMsg msg="There was an error" />;
  }
  if (coupon && !isError) {
    content = (
      <>
        <div className="col-span-12 lg:col-span-4">
          <form onSubmit={handleSubmit((data) => handleSubmitEditCoupon(data,id))}>
            <div className="mb-6 bg-white px-8 py-8 rounded-md">
              <div className="mb-5">
                <p className="mb-0 text-base text-black">coupon name</p>
                <input
                  {...register("coupon_name", { required: "coupon name is required" })}
                  className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                  placeholder="coupon name"
                  defaultValue={coupon.coupon_name}
                />
              </div>
              <div className="mb-5">
                <p className="mb-0 text-base text-black">amount</p>
                <input
                  type="number"
                  step="0.01"
                  {...register("amount", { required: "amount is required" })}
                  className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                  placeholder="amount"
                  defaultValue={coupon.amount}
                />
              </div>
              <div className="mb-5">
                <p className="mb-0 text-base text-black">expire date</p>
                <input
                  type="date"
                  {...register("expire_date", { required: "expire date is required" })}
                  className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                  defaultValue={coupon.expire_date ? coupon.expire_date : undefined}
                />
              </div>
              <div className="mb-5">
                <p className="mb-0 text-base text-black">coupon code</p>
                <input
                  {...register("coupon_code", { required: "coupon code is required" })}
                  className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                  placeholder="coupon code"
                  defaultValue={coupon.coupon_code}
                />
              </div>
              <div className="mb-5">
                <p className="mb-0 text-base text-black">terms</p>
                <textarea
                  {...register("terms")}
                  className="input w-full rounded-md border border-gray6 px-6 text-base min-h-[80px] py-3"
                  placeholder="terms"
                  defaultValue={coupon.terms || ''}
                />
              </div>
              <div className="mb-5">
                <p className="mb-0 text-base text-black">minimum amount</p>
                <input
                  type="number"
                  step="0.01"
                  {...register("minimum_amount", { required: "minimum amount is required" })}
                  className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                  placeholder="minimum amount"
                  defaultValue={coupon.minimum_amount}
                />
              </div>
              <div className="mb-5 flex items-center space-x-3">
                <input
                  type="checkbox"
                  defaultChecked={coupon.active}
                  {...register("active")}
                  id="active-edit"
                />
                <label htmlFor="active-edit" className="text-base text-black">active status</label>
              </div>

              <button className="tp-btn px-7 py-2">Edit Coupon</button>
            </div>
          </form>
        </div>
      </>
    );
  }
  return (
    <>
      <div className="grid grid-cols-12 gap-6">
        {content}
        <div className="col-span-12 lg:col-span-8">
          {/* brand table start */}
          <div className="relative overflow-x-auto bg-white px-8 py-4 rounded-md">
            <div className="overflow-scroll 2xl:overflow-visible">
              <CouponTable cls="w-[975px] 2xl:w-full" setOpenSidebar={setOpenSidebar} />
            </div>
          </div>
          {/* brand table end */}
        </div>
      </div>
    </>
  );
};

export default CouponEditArea;
