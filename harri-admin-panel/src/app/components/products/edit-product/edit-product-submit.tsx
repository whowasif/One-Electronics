"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetProductQuery } from "@/redux/product/productApi";
import ErrorMsg from "../../common/error-msg";

type EditValues = {
  name: string;
  description?: string;
  category_id?: number;
  price?: number;
  brand?: string;
  product_type?: string;
  model?: string;
  stock?: number;
  image_url?: string;
  wattage?: string;
  battery_capacity?: string;
  switch_type?: string;
  socket_type?: string;
  features?: string;
  is_featured?: boolean;
  coupon_id?: number;
};

const EditProductSubmit = ({ id }: { id: string }) => {
  const { data: product, isError, isLoading } = useGetProductQuery(id);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditValues>();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";

  const fetchWithTimeout = async (input: RequestInfo | URL, init?: RequestInit, timeoutMs = 90000) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(input, { ...(init || {}), signal: controller.signal });
    } finally {
      clearTimeout(timeoutId);
    }
  };

  // Prefill form when product loaded
  useEffect(() => {
    if (product) {
      reset({
        name: product.name ?? product.title,
        description: product.description,
        category_id: product.category_id ?? (product.category?.id ? Number(product.category.id) : undefined),
        price: product.price ?? product.originalPrice,
        brand: product.brand_raw ?? product.brand?.name,
        product_type: product.product_type ?? product.type,
        model: product.model,
        stock: product.stock ?? product.quantity,
        image_url: product.image_url ?? product.image,
        wattage: product.wattage,
        battery_capacity: product.battery_capacity,
        switch_type: product.switch_type,
        socket_type: product.socket_type,
        features: Array.isArray(product.features) ? JSON.stringify(product.features) : (product.features ?? ''),
        is_featured: product.is_featured,
        coupon_id: product.coupon_id ? Number(product.coupon_id) : undefined,
      });
      setUploadedUrl(product.image_url ?? product.image);
    }
  }, [product, reset]);

  // auto preview image if changed (no upload yet)
  useEffect(() => {
    if (!imageFile) return;
    const obj = URL.createObjectURL(imageFile);
    setUploadedUrl(obj);
    return () => URL.revokeObjectURL(obj);
  }, [imageFile]);

  const onSubmit = async (values: EditValues) => {
    setSubmitting(true);
    try {
      const payload: EditValues = { ...values, image_url: uploadedUrl ?? values.image_url };
      // If a new file was selected, upload it now
      if (imageFile) {
        setUploading(true);
        const fd = new FormData();
        fd.append('file', imageFile);
        const r = await fetchWithTimeout(`${baseUrl}/cloudinary/upload`, { method: 'POST', body: fd }, 90000);
        if (!r.ok) throw new Error(await r.text());
        const j = await r.json();
        payload.image_url = j.url;
        // @ts-ignore
        payload.image_public_id = j.public_id;
      }
      const res = await fetch(`${baseUrl}/products/edit-product/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Update failed: ${res.status} ${t}`);
      }
      alert('Product updated');
    } catch (e:any) {
      alert(e.message || 'Failed to update');
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  if (isLoading) return <h2>Loading...</h2>;
  if (!isLoading && isError) return <ErrorMsg msg="There was an error" />;
  if (!product) return <ErrorMsg msg="No product" />;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="bg-white p-6 rounded-md space-y-4">
        <h4 className="text-lg">General</h4>
        <input className="input" placeholder="Name" {...register('name', { required: true })} />
        {errors.name && <p className="text-xs text-red-500">Name required</p>}
        <textarea className="input" placeholder="Description" {...register('description')} />
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          <input type="number" step="0.01" className="input" placeholder="Price" {...register('price')} />
          <input className="input" placeholder="Brand" {...register('brand')} />
          <input className="input" placeholder="Product Type" {...register('product_type')} />
          <input className="input" placeholder="Model" {...register('model')} />
          <input type="number" className="input" placeholder="Stock" {...register('stock')} />
          <select className="input" {...register('category_id')}> 
            <option value="">Category</option>
            <option value={1}>LED Light (1)</option>
            <option value={2}>Fan (2)</option>
            <option value={3}>Switch (3)</option>
            <option value={4}>Socket (4)</option>
            <option value={5}>Accessories (5)</option>
          </select>
        </div>
      </div>

      <div className="bg-white p-6 rounded-md grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        <input className="input" placeholder="Wattage" {...register('wattage')} />
        <input className="input" placeholder="Battery Capacity" {...register('battery_capacity')} />
        <input className="input" placeholder="Switch Type" {...register('switch_type')} />
        <input className="input" placeholder="Socket Type" {...register('socket_type')} />
        <textarea className="input" placeholder="Features (JSON or text)" {...register('features')} />
        <div className="flex items-center space-x-2">
          <input type="checkbox" {...register('is_featured')} />
          <span>Featured?</span>
        </div>
        <input type="number" className="input" placeholder="Coupon ID" {...register('coupon_id')} />
      </div>

      <div className="bg-white p-6 rounded-md space-y-2">
        <p className="text-sm">Image</p>
        <input type="file" accept="image/*" onChange={(e)=> setImageFile(e.target.files?.[0] ?? null)} />
        {uploading && <p className="text-xs text-slate-500">Uploading...</p>}
        {uploadedUrl && !uploading && <img src={uploadedUrl} alt="preview" className="h-24 w-24 object-cover rounded" />}
      </div>

      <button className="tp-btn px-5 py-2" type="submit" disabled={submitting || uploading}>{submitting ? 'Saving...' : uploading ? 'Image Uploading...' : 'Save Changes'}</button>
    </form>
  );
};

export default EditProductSubmit;
