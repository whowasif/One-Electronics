"use client";
import React, { useState } from "react";
import ProfileContent from "./profile-content";
import ProfileImage from "./profile-image";
import { useUpdateProfileMutation } from "@/redux/auth/authApi";

const ProfileArea = () => {
  // Deferred image upload state (selected but not yet uploaded)
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreview, setPendingPreview] = useState<string | null>(null);
  const [updateProfile, { data: updateData }] = useUpdateProfileMutation();
  return (
    <>
      <div className="bg-white rounded-md pt-10 mb-10">
        <ProfileImage 
          updateData={updateData}
          pendingPreview={pendingPreview}
          onPick={(file, preview) => {
            setPendingFile(file);
            setPendingPreview(preview);
          }}
          onClear={() => {
            if (pendingPreview) URL.revokeObjectURL(pendingPreview);
            setPendingFile(null);
            setPendingPreview(null);
          }}
        />
      </div>

      {/* profile content start */}
      <ProfileContent
        pendingFile={pendingFile}
        clearPending={() => {
          if (pendingPreview) URL.revokeObjectURL(pendingPreview);
          setPendingFile(null);
          setPendingPreview(null);
        }}
        updateProfile={updateProfile}
      />
      {/* profile content end */}
    </>
  );
};

export default ProfileArea;
