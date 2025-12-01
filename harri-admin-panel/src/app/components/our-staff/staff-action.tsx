import { Delete, Edit } from "@/svg";
import Link from "next/link";
import React, { useState } from "react";
import Swal from "sweetalert2";
import DeleteTooltip from "../tooltip/delete-tooltip";
import EditTooltip from "../tooltip/edit-tooltip";
import { useDeleteStaffMutation } from "@/redux/auth/authApi";
import { notifyError, notifySuccess } from "@/utils/toast";
import { useRouter } from "next/navigation";

// prop type
type IPropType = {
  id: string;
  currentUserId?: number | string;
};

const StaffAction = ({ id, currentUserId }: IPropType) => {
  const [showEdit, setShowEdit] = useState<boolean>(false);
  const [showDelete, setShowDelete] = useState<boolean>(false);
  const [deleteStaff, { data: delData }] = useDeleteStaffMutation();
  const router = useRouter();

  // Check if this staff is the currently logged-in admin
  const isSelf = currentUserId ? (String(currentUserId) === String(id) || Number(currentUserId) === Number(id)) : false;

  // DEBUG LOGS
  console.log('=== STAFF ACTION DEBUG ===');
  console.log('Staff ID:', id, 'Type:', typeof id);
  console.log('Current User ID:', currentUserId, 'Type:', typeof currentUserId);
  console.log('String comparison:', String(currentUserId) === String(id));
  console.log('Number comparison:', Number(currentUserId) === Number(id));
  console.log('Is Self:', isSelf);
  console.log('=========================');

  const handleDelete = async (id: string) => {
    console.log('🗑️ DELETE CLICKED - ID:', id);
    if (isSelf) {
      console.log('❌ Blocked: Cannot delete self');
      notifyError("You cannot delete your own account");
      return;
    }
    console.log('✅ Showing confirmation dialog');
    Swal.fire({
      title: "Are you sure?",
      text: `Delete this staff member?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      console.log('Dialog result:', result);
      if (result.isConfirmed) {
        console.log('🔄 Calling deleteStaff mutation for ID:', id);
        try {
          const res = await deleteStaff(id);
          console.log('Delete response:', res);
          if ("error" in res) {
            console.error('❌ Delete error:', res.error);
            if ("data" in res.error) {
              const errorData = res.error.data as { message?: string };
              if (typeof errorData.message === "string") {
                return notifyError(errorData.message);
              }
            }
            return notifyError("Failed to delete");
          } else {
            console.log('✅ Delete successful');
            notifySuccess("Admin deleted successfully");
            router.push('/our-staff')
          }
        } catch (error) {
          console.error('❌ Delete exception:', error);
          notifyError("Something went wrong");
        }
      } else {
        console.log('❌ User cancelled deletion');
      }
    });
  };

  return (
    <>
      <div className="relative">
        {isSelf ? (
          <button
            type="button"
            disabled
            title="You cannot edit your own account here"
            className="w-10 h-10 leading-10 text-tiny bg-gray-300 text-gray-500 rounded-md cursor-not-allowed opacity-50"
          >
            <Edit />
          </button>
        ) : (
          <Link href={`/our-staff/${id}`}>
            <button
              type="button"
              onMouseEnter={() => setShowEdit(true)}
              onMouseLeave={() => setShowEdit(false)}
              className="w-10 h-10 leading-10 text-tiny bg-success text-white rounded-md hover:bg-green-600"
            >
              <Edit />
            </button>
          </Link>
        )}
        {!isSelf && <EditTooltip showEdit={showEdit} />}
      </div>
      <div className="relative">
        {isSelf ? (
          <button
            type="button"
            disabled
            title="You cannot delete your own account"
            className="w-10 h-10 leading-[33px] text-tiny bg-gray-200 text-gray-400 rounded-md cursor-not-allowed opacity-50"
          >
            <Delete />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              console.log('🔴 DELETE BUTTON CLICKED for ID:', id);
              handleDelete(id);
            }}
            onMouseEnter={() => setShowDelete(true)}
            onMouseLeave={() => setShowDelete(false)}
            className="w-10 h-10 leading-[33px] text-tiny bg-white border border-gray text-slate-600 rounded-md hover:bg-danger hover:border-danger hover:text-white"
          >
            <Delete />
          </button>
        )}
        {!isSelf && <DeleteTooltip showDelete={showDelete} />}
      </div>
    </>
  );
};

export default StaffAction;
