import React from "react";
import { CloseTwo } from "@/svg";
import {
  Control,
  FieldErrors,
  UseFormHandleSubmit,
  UseFormRegister,
} from "react-hook-form";
import CouponFormField from "../brand/form-field-two";

// prop type
type IPropType = {
  propsItems: {
    openSidebar: boolean;
    setOpenSidebar: React.Dispatch<React.SetStateAction<boolean>>;
    setIsSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
    // simplified form, no product type or logo
    handleCouponSubmit: (data: any) => void;
    isSubmitted: boolean;
    register: UseFormRegister<any>;
    errors: FieldErrors<any>;
    handleSubmit: UseFormHandleSubmit<any, undefined>;
    control: Control;
  };
};

const CouponOffcanvas = ({ propsItems }: IPropType) => {
  const {
    openSidebar,
    setOpenSidebar,
    isSubmitted,
    setIsSubmitted,
    errors,
    handleCouponSubmit,
    handleSubmit,
    register,
    control,
  } = propsItems;
  // simplified form: no image upload, product type selection removed
  return (
    <>
      <div
        className={`offcanvas-area fixed top-0 right-0 h-full bg-white w-[280px] sm:w-[400px] z-[999] overflow-y-scroll overscroll-y-contain scrollbar-hide shadow-md translate-x-[calc(100%+80px)]  transition duration-300 ${
          openSidebar ? "offcanvas-opened" : ""
        }`}
      >
        <div className="flex flex-col justify-between h-full">
          {/* main wrap */}
          <form onSubmit={handleSubmit((data) => handleCouponSubmit(data))}>
            <div className="flex items-center space-x-3 py-3 px-8 shadow-md sticky top-0 left-0 right-0 w-full z-[99] bg-white">
              <button
                onClick={() => setOpenSidebar(false)}
                className="text-black offcanvas-close-btn"
              >
                <CloseTwo />
              </button>
              <p className="mb-0 text-[15px] font-medium text-[#82808a]">
                Enter Coupon Details
              </p>
            </div>
            {/* <!-- main content --> */}
            <div className="px-8 pt-6">
              <div className="">
                <div className="mb-5">
                  <p className="mb-0 text-base text-black">coupon name</p>
                  <input
                    {...register("coupon_name", { required: "coupon name is required" })}
                    className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                    placeholder="coupon name"
                  />
                  {errors.coupon_name && (
                    <span className="text-danger text-sm">{String(errors.coupon_name.message)}</span>
                  )}
                </div>
                <div className="mb-5">
                  <p className="mb-0 text-base text-black">amount</p>
                  <input
                    type="number"
                    step="0.01"
                    {...register("amount", { required: "amount is required" })}
                    className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                    placeholder="amount"
                  />
                  {errors.amount && (
                    <span className="text-danger text-sm">{String(errors.amount.message)}</span>
                  )}
                </div>
                <div className="mb-5">
                  <p className="mb-0 text-base text-black">expire date</p>
                  <input
                    type="date"
                    {...register("expire_date", { required: "expire date is required" })}
                    className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                  />
                  {errors.expire_date && (
                    <span className="text-danger text-sm">{String(errors.expire_date.message)}</span>
                  )}
                </div>
                <div className="mb-5">
                  <p className="mb-0 text-base text-black">coupon code</p>
                  <input
                    {...register("coupon_code", { required: "coupon code is required" })}
                    className="input w-full h-[44px] rounded-md border border-gray6 px-6 text-base"
                    placeholder="coupon code"
                  />
                  {errors.coupon_code && (
                    <span className="text-danger text-sm">{String(errors.coupon_code.message)}</span>
                  )}
                </div>
                <div className="mb-5">
                  <p className="mb-0 text-base text-black">terms</p>
                  <textarea
                    {...register("terms")}
                    className="input w-full rounded-md border border-gray6 px-6 text-base min-h-[80px] py-3"
                    placeholder="terms"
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
                  />
                  {errors.minimum_amount && (
                    <span className="text-danger text-sm">{String(errors.minimum_amount.message)}</span>
                  )}
                </div>
                <div className="mb-5 flex items-center space-x-3">
                  <input type="checkbox" {...register("active")} id="active" />
                  <label htmlFor="active" className="text-base text-black">active status</label>
                </div>
              </div>
            </div>
            <div className="sm:flex items-center sm:space-x-3 py-6 px-8 sticky bottom-0 left-0 right-0 w-full z-[99] bg-white shadow-_md mt-8 flex-wrap sm:flex-nowrap">
              <button
                type="submit"
                className="tp-btn w-full sm:w-1/2 items-center justify-around mb-2 sm:mb-0"
              >
                Add Coupon
              </button>
              <button
                type="button"
                onClick={() => setOpenSidebar(false)}
                className="tp-btn w-full sm:w-1/2 items-center justify-around border border-gray6 bg-white text-black hover:text-white hover:border-danger hover:bg-danger"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <div
        onClick={() => setOpenSidebar(false)}
        className={`body-overlay fixed bg-black top-0 left-0 w-full h-full z-[60] invisible opacity-0 transition-all duration-300 ${openSidebar ? "opened" : ""}`}
      ></div>
    </>
  );
};

export default CouponOffcanvas;
