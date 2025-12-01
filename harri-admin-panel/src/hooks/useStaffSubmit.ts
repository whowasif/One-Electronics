import { notifySuccess, notifyError } from "@/utils/toast";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useAddStaffMutation, useUpdateStaffMutation } from "@/redux/auth/authApi";

type StaffFormValues = {
  username: string;
  full_name: string;
  email: string;
  password?: string;
  is_active: string; // "true" | "false" from select
};

const useStaffSubmit = () => {
  const [role, setRole] = useState<string>("admin");
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [staffImg, setStaffImg] = useState<string>(""); // Cloudinary URL from GlobalImgUpload
  const router = useRouter();

  const [addStaff] = useAddStaffMutation();
  const [updateStaff] = useUpdateStaffMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<StaffFormValues>();

  const buildPayload = (data: StaffFormValues) => ({
    username: data.username,
    full_name: data.full_name,
    email: data.email,
    password: data.password,
    role,
    is_active: data.is_active === "true",
    image: staffImg || undefined, // send only if selected
  });

  const handleSubmitStuff = async (data: StaffFormValues) => {
    try {
      const res = await addStaff(buildPayload(data));
      if ("error" in res) {
        if ("data" in res.error) {
          const errorData = res.error.data as { message?: string };
          if (typeof errorData.message === "string") {
            return notifyError(errorData.message);
          }
        }
        return notifyError("Failed to add admin");
      }
      notifySuccess("Admin added successfully");
      setIsSubmitted(true);
      reset();
      setStaffImg("");
    } catch (error) {
      notifyError("Something went wrong");
    }
  };

  const handleSubmitEditStuff = async (data: StaffFormValues, id: string) => {
    try {
      const res = await updateStaff({ id, data: buildPayload(data) });
      if ("error" in res) {
        if ("data" in res.error) {
          const errorData = res.error.data as { message?: string };
          if (typeof errorData.message === "string") {
            return notifyError(errorData.message);
          }
        }
        return notifyError("Failed to update admin");
      }
      notifySuccess("Admin updated successfully");
      setIsSubmitted(true);
      router.push("/our-staff");
      reset();
      setStaffImg("");
    } catch (error) {
      notifyError("Something went wrong");
    }
  };

  return {
    register,
    handleSubmit,
    errors,
    handleSubmitStuff,
    isSubmitted,
    handleSubmitEditStuff,
    role,
    setRole,
    setStaffImg,
  };
};

export default useStaffSubmit;
