import React, { useEffect } from "react";
import Image from "next/image";
import useUploadImage from "@/hooks/useUploadImg";
import upload_default from "@assets/img/icons/upload.png";
import Loading from "../common/loading";
import UploadImage from "../products/add-product/upload-image";

// prop type
type IPropType = {
  setImage: React.Dispatch<React.SetStateAction<string>>;
  isSubmitted: boolean;
  default_img?: string;
  image?: string;
  setIsSubmitted?:React.Dispatch<React.SetStateAction<boolean>>;
  publicId?: string;
  baseUrl?: string;
  onDeleted?: () => void;
};

const GlobalImgUpload = ({setImage,isSubmitted,default_img,image,setIsSubmitted, publicId, baseUrl, onDeleted}: IPropType) => {
  const { handleImageUpload, uploadData, isError, isLoading } = useUploadImage();
  const showDefaultImage = !uploadData && !isLoading && !isError && default_img;
  const showExistingImage = !uploadData && !isLoading && !isError && !default_img && image;

  const upload_img = isLoading ? (
    <Loading loading={isLoading} spinner="scale" />
  ) : uploadData?.data.url ? (
    <div className="relative inline-block">
      <UploadImage
        file={{
          url: uploadData.data.url,
          id: uploadData.data.id,
        }}
        isCenter={true}
        setImgUrl={setImage}
      />
      <button
        type="button"
        className="absolute top-1 right-1 z-20 bg-white/90 hover:bg-white text-gray-700 rounded-full p-1 shadow"
        onClick={async () => {
          // Attempt to delete newly uploaded image as well
          const currentUrl = uploadData?.data?.url as string | undefined;
          const extractPublicId = (url?: string) => {
            if (!url) return undefined;
            try {
              const m = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
              return m?.[1];
            } catch { return undefined; }
          };
          const pid = publicId || extractPublicId(currentUrl);
          if (baseUrl && pid) {
            try {
              await fetch(`${baseUrl}/cloudinary/delete`, {
                method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ public_id: pid })
              });
            } catch {}
          }
          setImage("");
          onDeleted && onDeleted();
        }}
        aria-label="Delete image"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </div>
  ) : showDefaultImage ? (
    <div className="relative inline-block">
      <Image src={default_img} alt="upload-img" width={100} height={91} />
      <button
        type="button"
        className="absolute top-1 right-1 z-20 bg-white/90 hover:bg-white text-gray-700 rounded-full p-1.5 shadow"
        onClick={async () => {
          // Attempt to get public_id either from prop or by parsing the URL
          const extractPublicId = (url?: string) => {
            if (!url) return undefined;
            try {
              const m = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
              return m?.[1];
            } catch { return undefined; }
          };
          const pid = publicId || extractPublicId(default_img);
          if (!pid || !baseUrl) { setImage(""); onDeleted && onDeleted(); return; }
          try {
            const r = await fetch(`${baseUrl}/cloudinary/delete`, {
              method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ public_id: pid })
            });
            if (!r.ok) throw new Error(await r.text());
            setImage("");
            onDeleted && onDeleted();
          } catch (e:any) {
            // swallow error; UI won't block
          }
        }}
        aria-label="Delete image"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </div>
  ) : showExistingImage ? (
    <div className="relative inline-block">
      {/* When editing and component received current image via props */}
      {/* @ts-ignore */}
      <Image src={image as string} alt="upload-img" width={100} height={91} />
      <button
        type="button"
        className="absolute top-1 right-1 z-20 bg-white/90 hover:bg-white text-gray-700 rounded-full p-1.5 shadow"
        onClick={async () => {
          // Attempt to parse public id from provided image URL if prop publicId missing
          const extractPublicId = (url?: string) => {
            if (!url) return undefined;
            try {
              const m = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
              return m?.[1];
            } catch { return undefined; }
          };
          const pid = publicId || extractPublicId(image as string);
          if (!baseUrl) { setImage(""); onDeleted && onDeleted(); return; }
          if (pid) {
            try {
              const r = await fetch(`${baseUrl}/cloudinary/delete`, {
                method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ public_id: pid })
              });
              if (!r.ok) throw new Error(await r.text());
            } catch {}
          }
          setImage("");
          onDeleted && onDeleted();
        }}
        aria-label="Delete image"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </div>
  ) : (
    <Image src={upload_default} alt="upload-img" width={100} height={91} />
  );

  // set upload image
  useEffect(() => {
    if(isLoading && setIsSubmitted){
      setIsSubmitted(false)
    }
  }, [isLoading, setIsSubmitted]);

  useEffect(() => {
    if (uploadData && !isError && !isLoading) {
      setImage(uploadData.data.url);
    } else if (default_img) {
      setImage(default_img);
    }
  }, [default_img, uploadData, isError, isLoading, setImage]);
  

  return (
    <div className="mb-6">
      <p className="mb-2 text-base text-black">Upload Image</p>
      <div className="text-center relative">
        {isSubmitted ? (
          <Image
            src={upload_default}
            alt="upload-img"
            width={100}
            height={91}
          />
        ) : (
          upload_img
        )}
        {/* Fallback cross button to ensure visibility across all layouts */}
        {(!isSubmitted) && (default_img || image || uploadData?.data?.url) && (
          <button
            type="button"
            className="absolute top-0 right-0 mt-1 mr-1 z-30 bg-white/95 hover:bg-white text-gray-700 rounded-full p-1.5 shadow"
            onClick={async () => {
              const extractPublicId = (url?: string) => {
                if (!url) return undefined;
                try {
                  const m = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
                  return m?.[1];
                } catch { return undefined; }
              };
              const currentUrl = (uploadData?.data?.url as string) || default_img || (image as string);
              const pid = publicId || extractPublicId(currentUrl);
              if (baseUrl && pid) {
                try {
                  await fetch(`${baseUrl}/cloudinary/delete`, {
                    method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ public_id: pid })
                  });
                } catch {}
              }
              setImage("");
              onDeleted && onDeleted();
            }}
            aria-label="Delete image"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        )}
      </div>
      <span className="text-tiny text-center w-full inline-block mb-3">
        (Only png* jpg* jpeg* webp/ will be accepted)
      </span>
      <div className="">
        <input
          onChange={handleImageUpload}
          type="file"
          name="image"
          id="categoryImage"
          className="hidden"
        />
        <label
          htmlFor="categoryImage"
          className="text-tiny w-full inline-block py-1 px-4 rounded-md border border-gray6 text-center hover:cursor-pointer hover:bg-theme hover:text-white hover:border-theme transition"
        >
          Upload Image
        </label>
      </div>
    </div>
  );
};

export default GlobalImgUpload;
