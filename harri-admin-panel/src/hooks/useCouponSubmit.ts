import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { notifyError, notifySuccess } from "@/utils/toast";
import { useAddCouponMutation, useEditCouponMutation } from "@/redux/coupon/couponApi";
import dayjs from "dayjs";

const useCouponSubmit = () => {
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [openSidebar, setOpenSidebar] = useState<boolean>(false);
  const [editId, setEditId] = useState<string>("");
  const router = useRouter();

  // add coupon
  const [addCoupon, { }] = useAddCouponMutation();
  // edit coupon
  const [editCoupon, { }] = useEditCouponMutation();
  // react hook form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
  } = useForm();


  useEffect(() => {
    if (!openSidebar) {
      reset();
    }
  }, [openSidebar, reset]);
  // submit handle
  const handleCouponSubmit = async (data: any) => {
    try {
      const coupon_data = {
        coupon_name: data?.coupon_name,
        amount: Number(data?.amount),
        expire_date: dayjs(data?.expire_date).format("YYYY-MM-DD"),
        coupon_code: data?.coupon_code,
        terms: data?.terms || undefined,
        active: data?.active === true || data?.active === "on" ? true : false,
        minimum_amount: Number(data?.minimum_amount),
      };

      const res = await addCoupon(coupon_data);
      if ("error" in res) {
        if ("data" in res.error) {
          const errorData = res.error.data as { message?: string };
          if (typeof errorData.message === "string") {
            return notifyError(errorData.message);
          }
        }
      } else {
        notifySuccess("Coupon added successfully");
        setIsSubmitted(true);
        setOpenSidebar(false);
        reset();
      }
    } catch (error) {
      console.log(error);
      notifyError("Something went wrong");
    }
  };

  // handle edit coupon submit
  const handleSubmitEditCoupon = async (data: any, id: string) => {
    try {
      const coupon_data = {
        coupon_name: data?.coupon_name,
        amount: data?.amount ? Number(data.amount) : undefined,
        expire_date: data?.expire_date
          ? dayjs(data.expire_date).format("YYYY-MM-DD")
          : undefined,
        coupon_code: data?.coupon_code,
        terms: data?.terms,
        active:
          data?.active === undefined
            ? undefined
            : data?.active === true || data?.active === "on"
            ? true
            : false,
        minimum_amount: data?.minimum_amount
          ? Number(data.minimum_amount)
          : undefined,
      };
      const res = await editCoupon({ id, data: coupon_data });
      if ("error" in res) {
        if ("data" in res.error) {
          const errorData = res.error.data as { message?: string };
          if (typeof errorData.message === "string") {
            return notifyError(errorData.message);
          }
        }
      } else {
        notifySuccess("Coupon update successfully");
        router.push("/coupon");
        setIsSubmitted(true);
        reset();
      }
    } catch (error) {
      console.log(error);
      notifyError("Something went wrong");
    }
  };

  return {
    handleCouponSubmit,
    isSubmitted,
    setIsSubmitted,
    // no image or product type in simplified form
    register,
    handleSubmit,
    errors,
    openSidebar,
    setOpenSidebar,
    control,
    handleSubmitEditCoupon,
    setEditId,
  };
};

export default useCouponSubmit;
