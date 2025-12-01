// @ts-nocheck
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { notifySuccess, notifyError } from "@/utils/toast";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

type AddValues = {
  title: string;
  description: string;
  price: number | string;
  stock: number | string;
  category_id: number | string;
  model?: string;
  specs?: string;
  wattage?: string;
  battery_capacity?: string;
  switch_type?: string;
  socket_type?: string;
  features?: string;
  coupon_id?: string;
  is_featured?: boolean;
};

const AddProductModern: React.FC = () => {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AddValues>({
    defaultValues: {
      is_featured: false,
    },
  });

  const [uploading, setUploading] = useState(false);
  const [selectedFile1, setSelectedFile1] = useState<File | null>(null);
  const [selectedFile2, setSelectedFile2] = useState<File | null>(null);
  const [previewUrl1, setPreviewUrl1] = useState<string | null>(null);
  const [previewUrl2, setPreviewUrl2] = useState<string | null>(null);
  const [categories, setCategories] = useState<Array<{id:number; name:string}>>([]);
  const [catLoading, setCatLoading] = useState(false);

  const adminCookie = Cookies.get("admin");
  const accessToken = useMemo(() => {
    try {
      if (!adminCookie) return undefined;
      const parsed = JSON.parse(adminCookie);
      return parsed?.accessToken as string | undefined;
    } catch {
      return undefined;
    }
  }, [adminCookie]);

  useEffect(() => {
    const load = async () => {
      setCatLoading(true);
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || '';
        const res = await fetch(`${baseUrl}/category/show`, {
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
        });
        const data = await res.json();
        const list = Array.isArray(data?.categories) ? data.categories : data;
        const opts = (list || []).map((c: any) => ({ id: Number(c.id), name: c.name }));
        setCategories(opts);
      } catch (e:any) {
        notifyError(e.message || 'Failed to load categories');
      } finally {
        setCatLoading(false);
      }
    };
    load();
  }, [accessToken]);

  const onFileChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (previewUrl1) URL.revokeObjectURL(previewUrl1);
    setSelectedFile1(file);
    const obj = URL.createObjectURL(file);
    setPreviewUrl1(obj);
  };

  const onFileChange2 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (previewUrl2) URL.revokeObjectURL(previewUrl2);
    setSelectedFile2(file);
    const obj = URL.createObjectURL(file);
    setPreviewUrl2(obj);
  };

  const removeSelectedImage1 = () => {
    if (previewUrl1) URL.revokeObjectURL(previewUrl1);
    setPreviewUrl1(null);
    setSelectedFile1(null);
  };

  const removeSelectedImage2 = () => {
    if (previewUrl2) URL.revokeObjectURL(previewUrl2);
    setPreviewUrl2(null);
    setSelectedFile2(null);
  };

  const onSubmit = async (values: AddValues) => {
    if (!accessToken) {
      notifyError("Not authenticated");
      return;
    }

    try {
      const payload: any = {
        title: values.title,
        description: values.description,
        price: Number(values.price || 0),
        stock: Number(values.stock || 0),
        category_id: Number(values.category_id || 0),
        model: values.model || "",
        specs: values.specs || "",
        wattage: values.wattage || "",
        battery_capacity: values.battery_capacity || "",
        switch_type: values.switch_type || "",
        socket_type: values.socket_type || "",
        features: values.features || "",
        coupon_id: values.coupon_id || "",
        is_featured: !!values.is_featured,
      };

      let image1: string | undefined;
      let image2: string | undefined;
      let publicId1: string | undefined;
      let publicId2: string | undefined;
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || '';
      if (selectedFile1 || selectedFile2) {
        setUploading(true);
        if (selectedFile1) {
          const fd1 = new FormData();
          fd1.append('file', selectedFile1);
          const upRes1 = await fetch(`${baseUrl}/cloudinary/upload`, { method: 'POST', body: fd1 });
          if (!upRes1.ok) throw new Error(await upRes1.text());
          const j1 = await upRes1.json();
          image1 = j1.url;
          publicId1 = j1.public_id;
        }
        if (selectedFile2) {
          const fd2 = new FormData();
          fd2.append('file', selectedFile2);
          const upRes2 = await fetch(`${baseUrl}/cloudinary/upload`, { method: 'POST', body: fd2 });
          if (!upRes2.ok) throw new Error(await upRes2.text());
          const j2 = await upRes2.json();
          image2 = j2.url;
          publicId2 = j2.public_id;
        }
        // build image_url only from actual URLs
        const imageUrlPayload: any = {};
        if (image1) imageUrlPayload.image_1 = image1;
        if (image2) imageUrlPayload.image_2 = image2;
        if (Object.keys(imageUrlPayload).length > 0) {
          payload.image_url = imageUrlPayload;
          // primary image for legacy consumers
          payload.image = image1 || image2 || "";
          // @ts-ignore
          payload.image_public_id = publicId1 || publicId2;
        }
      }

      const res = await fetch(`${baseUrl}/products/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || "Failed to create product");
      }

      notifySuccess("Product created");
      reset();
      removeSelectedImage1();
      removeSelectedImage2();
      // Refresh the current route so latest data is shown
      router.refresh();
    } catch (err: any) {
      notifyError(err?.message || "Failed to create product");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">Add New Product</h1>
        <p className="text-gray-500">Create a new product listing with all required details</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Images */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="font-semibold text-lg">Product Images</h2>
            </div>
            <div className="flex flex-col gap-6">
              {/* Image 1 */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Image 1 (default)</p>
                <div className="w-full aspect-square rounded-lg border-2 border-dashed border-gray-300 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center hover:border-blue-400 transition-colors duration-300 relative">
                  {previewUrl1 ? (
                    <>
                      <img src={previewUrl1} alt="Preview" className="w-full h-full object-cover" />
                      <button type="button" onClick={removeSelectedImage1} className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-700 rounded-full p-1 shadow">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </>
                  ) : (
                    <div className="text-center">
                      <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-gray-400 text-sm">No image</span>
                    </div>
                  )}
                </div>
                <div className="w-full mt-3">
                  <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-medium rounded-lg cursor-pointer hover:from-blue-700 hover:to-blue-600 transition-all duration-300 shadow-md hover:shadow-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={onFileChange1}
                    />
                    {uploading ? "Uploading..." : "Choose Image 1"}
                  </label>
                </div>
              </div>

              {/* Image 2 */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Image 2 (hover)</p>
                <div className="w-full aspect-square rounded-lg border-2 border-dashed border-gray-300 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center hover:border-blue-400 transition-colors duration-300 relative">
                  {previewUrl2 ? (
                    <>
                      <img src={previewUrl2} alt="Preview" className="w-full h-full object-cover" />
                      <button type="button" onClick={removeSelectedImage2} className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-700 rounded-full p-1 shadow">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </>
                  ) : (
                    <div className="text-center">
                      <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-gray-400 text-sm">No image</span>
                    </div>
                  )}
                </div>
                <div className="w-full mt-3">
                  <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-medium rounded-lg cursor-pointer hover:from-blue-700 hover:to-blue-600 transition-all duration-300 shadow-md hover:shadow-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onFileChange2}
                  />
                  {uploading ? "Uploading..." : "Choose Image 2"}
                </label>
                <p className="text-xs text-gray-500 text-center mt-2">JPG, PNG, or WebP • Max 5MB</p>
              </div>
            </div>
            </div>
          </div>

          {/* Basic */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="font-semibold text-lg">Basic Information</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Name</label>
                <input
                  {...register("title", { required: "Name is required" })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="Enter product name"
                />
                {(errors.title?.message ?? "") !== "" && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.title?.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                <select
                  {...register("category_id", { required: "Category is required" })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  defaultValue=""
                >
                  <option value="" disabled>{catLoading ? 'Loading...' : 'Select category'}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {(errors.category_id?.message ?? "") !== "" && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.category_id?.message}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea
                  {...register("description")}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="Enter product description"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pricing & Inventory */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="font-semibold text-lg">Pricing & Inventory</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Price ($)</label>
              <input
                type="number"
                step="0.01"
                {...register("price", { required: "Price is required" })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                placeholder="0.00"
              />
              {(errors.price?.message ?? "") !== "" && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.price?.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Stock Quantity</label>
              <input
                type="number"
                {...register("stock", { required: "Stock is required" })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                placeholder="0"
              />
              {(errors.stock?.message ?? "") !== "" && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.stock?.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Model Number</label>
              <input
                {...register("model")}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                placeholder="e.g., ABC-123"
              />
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="font-semibold text-lg">Product Details</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Specifications</label>
              <input {...register("specs")} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200" placeholder="Technical specs" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Wattage</label>
              <input {...register("wattage")} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200" placeholder="e.g., 100W" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Battery Capacity</label>
              <input
                {...register("battery_capacity")}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                placeholder="e.g., 5000mAh"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Switch Type</label>
              <input {...register("switch_type")} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200" placeholder="e.g., Toggle" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Socket Type</label>
              <input {...register("socket_type")} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200" placeholder="e.g., Type C" />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Features</label>
              <textarea {...register("features")} rows={2} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200" placeholder="List key features" />
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="font-semibold text-lg">Additional Options</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-gray-700 cursor-pointer group">
              <input type="checkbox" {...register("is_featured")} className="w-4 h-4 text-pink-600 border-gray-300 rounded focus:ring-pink-500 transition-all duration-200" />
              <span className="group-hover:text-pink-600 transition-colors duration-200">Featured on homepage</span>
            </label>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Coupon ID</label>
              <input
                {...register("coupon_id")}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                placeholder="Optional coupon"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || uploading}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold hover:from-blue-700 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Create Product
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              reset();
              removeSelectedImage();
            }}
            className="px-6 py-3 rounded-lg border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProductModern;
