import Image from "next/image";
import React, { useEffect, useState } from "react";
import profile_img from "@assets/img/users/user-4.jpg";
import { CameraTwo } from "@/svg";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { IAdminUpdateRes } from "@/types/admin-type";
import Loading from "../common/loading";
import { notifyError } from "@/utils/toast";

// prop type
type IPropType = {
  updateData: IAdminUpdateRes | undefined;
  pendingPreview: string | null;
  onPick: (file: File, previewUrl: string) => void;
  onClear: () => void;
};

const ProfileImage = ({ updateData, pendingPreview, onPick, onClear }: IPropType) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [isUploading, setIsUploading] = useState(false);

  // Set initial profile image from user data
  useEffect(() => {
    // no-op; we defer upload and preview is driven by pendingPreview
  }, [user]);

  // Handle file selection and create local preview
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      notifyError('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      notifyError('Image size must be less than 5MB');
      return;
    }

    const localUrl = URL.createObjectURL(file);
    onPick(file, localUrl);
  };
  const displayImage = pendingPreview || user?.image || profile_img;

  return (
    <div className="px-8 pb-8 relative">
      <div className="-mt-[75px] mb-3 relative inline-block">
        {isUploading ? (
          <div className="w-[150px] h-[150px] rounded-[14px] border-4 border-white bg-white flex items-center justify-center">
            <Loading loading={isUploading} spinner="bar" />
          </div>
        ) : (
          <Image
            className="w-[150px] h-[150px] rounded-[14px] border-4 border-white bg-white"
            src={displayImage}
            width={150}
            height={150}
            alt="profile-img"
            style={{ objectFit: 'cover' }}
          />
        )}
        {/* Clear selected preview */}
        {pendingPreview && (
          <button
            type="button"
            aria-label="Remove selected image"
            onClick={() => {
              try { onClear(); } catch {}
            }}
            className="absolute -top-1 -right-1 translate-x-1/2 -translate-y-1/2 bg-white text-gray-700 rounded-full w-7 h-7 flex items-center justify-center shadow border"
            title="Remove selected image"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        )}
        <input
          onChange={handleImageChange}
          type="file"
          id="profilePhoto"
          className="hidden"
          accept="image/*"
        />
        <label
          htmlFor="profilePhoto"
          className="inline-block w-10 h-10 rounded-full shadow-lg text-white bg-theme border-[2px] border-white text-center absolute top-[6px] right-[6px] translate-x-1/2 -translate-y-1/2 hover:cursor-pointer hover:bg-theme-dark transition-colors flex items-center justify-center"
          title="Upload profile picture"
        >
          <CameraTwo />
        </label>
      </div>
      <div className="">
        <h5 className="text-xl mb-0 capitalize font-semibold">{user?.name || "Admin User"}</h5>
        <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
        {user?.role && (
          <span className="inline-block px-3 py-1 bg-theme/10 text-theme text-xs rounded-full mt-2 capitalize">
            {user.role}
          </span>
        )}
      </div>
    </div>
  );
};

export default ProfileImage;
