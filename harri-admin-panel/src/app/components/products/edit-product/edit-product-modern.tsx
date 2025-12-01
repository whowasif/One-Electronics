// @ts-nocheck
"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetProductQuery } from "@/redux/product/productApi";
import { useRouter } from "next/navigation";
// Removed ErrorMsg import; inline error text used instead

// Align with IAddProduct / IProduct structure
type EditValues = {
  title: string;
  description?: string;
  price?: number;
  originalPrice?: number;
  quantity?: number;
  category_id?: string; // store id only for patch
  brand_name?: string;
  type?: string;
  image?: string; // kept for backward compatibility
};

const EditProductModern = ({ id }: { id: string }) => {
  const router = useRouter();
  const { data: product, isError, isLoading } = useGetProductQuery(id);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditValues>();
  const [imageFile1, setImageFile1] = useState<File | null>(null);
  const [imageFile2, setImageFile2] = useState<File | null>(null);
  const [preview1, setPreview1] = useState<string | undefined>(undefined);
  const [preview2, setPreview2] = useState<string | undefined>(undefined);
  const [currentPublicId1, setCurrentPublicId1] = useState<string | undefined>(undefined);
  const [currentPublicId2, setCurrentPublicId2] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const [categories, setCategories] = useState<Array<{id:number; name:string}>>([]);
  const [catLoading, setCatLoading] = useState(false);

  // Prefill form when product loaded
  useEffect(() => {
    if (product) {
      const p: any = product;
      // Normalize possible image_url formats into image_1 / image_2
      let image1: string | undefined;
      let image2: string | undefined;

      if (p.imageUrl && typeof p.imageUrl === 'object') {
        image1 = p.imageUrl.image_1 ?? p.imageUrl.image1 ?? undefined;
        image2 = p.imageUrl.image_2 ?? p.imageUrl.image2 ?? undefined;
      } else if (p.image_url && typeof p.image_url === 'string') {
        try {
          const parsed = JSON.parse(p.image_url);
          if (parsed && typeof parsed === 'object') {
            image1 = parsed.image_1 ?? parsed.image1 ?? undefined;
            image2 = parsed.image_2 ?? parsed.image2 ?? undefined;
          }
        } catch {
          image1 = p.image_url;
        }
      } else if (Array.isArray(p.relatedImages) && p.relatedImages.length) {
        image1 = p.relatedImages[0];
        image2 = p.relatedImages[1];
      } else if (p.image) {
        image1 = p.image;
      }

      reset({
        title: p.title,
        description: p.description,
        price: p.price,
        originalPrice: p.originalPrice,
        quantity: p.quantity,
        category_id: p.category?.id,
        brand_name: p.brand?.name,
        type: p.type,
        image: image1,
      });
      setPreview1(image1);
      setPreview2(image2);
      if (p.image_public_id) {
        setCurrentPublicId1(p.image_public_id);
      }
    }
  }, [product, reset]);

  // Build local preview when user selects a new file (no upload yet)
  useEffect(() => {
    if (!imageFile1) return;
    const obj = URL.createObjectURL(imageFile1);
    setPreview1(obj);
    return () => URL.revokeObjectURL(obj);
  }, [imageFile1]);

  useEffect(() => {
    if (!imageFile2) return;
    const obj = URL.createObjectURL(imageFile2);
    setPreview2(obj);
    return () => URL.revokeObjectURL(obj);
  }, [imageFile2]);

  // Load categories for select
  useEffect(() => {
    const load = async () => {
      setCatLoading(true);
      try {
        const res = await fetch(`${baseUrl}/category/show`);
        const data = await res.json();
        const list = Array.isArray(data?.categories) ? data.categories : data;
        setCategories((list || []).map((c: any) => ({ id: Number(c.id), name: c.name })));
      } catch (e:any) {
        // swallow; selecting category still optional
      } finally {
        setCatLoading(false);
      }
    };
    load();
  }, [baseUrl]);

  const onSubmit = async (values: EditValues) => {
    try {
      setSubmitting(true);
      const payload: any = {
        title: values.title,
        description: values.description,
        price: values.price,
        originalPrice: values.originalPrice,
        quantity: values.quantity,
        type: values.type,
        image: preview1 ?? values.image,
        category: values.category_id ? { id: values.category_id } : undefined,
        brand: values.brand_name ? { name: values.brand_name } : undefined,
      };
      // Upload any changed images and construct image_url map
      let img1 = preview1 ?? values.image;
      let img2 = preview2;

      if (imageFile1 || imageFile2) {
        setUploading(true);
        if (imageFile1) {
          const fd1 = new FormData();
          fd1.append('file', imageFile1);
          const up1 = await fetch(`${baseUrl}/cloudinary/upload`, { method: 'POST', body: fd1 });
          if (!up1.ok) throw new Error(await up1.text());
          const j1 = await up1.json();
          img1 = j1.url;
          setCurrentPublicId1(j1.public_id);
        }
        if (imageFile2) {
          const fd2 = new FormData();
          fd2.append('file', imageFile2);
          const up2 = await fetch(`${baseUrl}/cloudinary/upload`, { method: 'POST', body: fd2 });
          if (!up2.ok) throw new Error(await up2.text());
          const j2 = await up2.json();
          img2 = j2.url;
          setCurrentPublicId2(j2.public_id);
        }
        setUploading(false);
      }

      if (img1 || img2) {
        payload.image_url = {
          image_1: img1 || img2 || "",
          image_2: img2 || null,
        };
        payload.image = img1 || img2 || "";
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
      alert('Product updated successfully!');
      // Ensure uploading flag is cleared in success path
      setUploading(false);
      // Refresh the current route so updated data is loaded
      router.refresh();
    } catch (e:any) {
      alert(e.message || 'Failed to update');
      // Clear uploading flag so button text returns to normal
      setUploading(false);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete existing Cloudinary image and clear fields
  const handleDeleteImage = async () => {
    // Try to resolve public_id either from state or by parsing URL
    let pubId = currentPublicId1;
    const extractPublicId = (url?: string) => {
      if (!url) return undefined;
      try {
        const m = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
        return m?.[1];
      } catch { return undefined; }
    };
    if (!pubId) pubId = extractPublicId(preview1);
    if (!pubId) {
      // Local-only preview; just clear
      setImageFile1(null);
      setPreview1(undefined);
      return;
    }
    try {
      const del = await fetch(`${baseUrl}/cloudinary/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public_id: pubId })
      });
      if (!del.ok) throw new Error(await del.text());
      // Clear UI
      setPreview1(undefined);
      setImageFile1(null);
      setCurrentPublicId1(undefined);
      // Persist clearing on server
      await fetch(`${baseUrl}/products/edit-product/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: null, image_public_id: null })
      });
      alert('Image deleted from Cloudinary');
    } catch (e:any) {
      alert(e.message || 'Failed to delete image');
    }
  };

  // Delete second (hover) image from Cloudinary
  const handleDeleteImage2 = async () => {
    let pubId = currentPublicId2;
    const extractPublicId = (url?: string) => {
      if (!url) return undefined;
      try {
        const m = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
        return m?.[1];
      } catch { return undefined; }
    };
    if (!pubId) pubId = extractPublicId(preview2);
    if (!pubId) {
      setImageFile2(null);
      setPreview2(undefined);
      return;
    }
    try {
      const del = await fetch(`${baseUrl}/cloudinary/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public_id: pubId })
      });
      if (!del.ok) throw new Error(await del.text());
      setPreview2(undefined);
      setImageFile2(null);
      setCurrentPublicId2(undefined);
      // Persist removal of second image on server by clearing image_2
      await fetch(`${baseUrl}/products/edit-product/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: { image_2: null } })
      });
      alert('Second image deleted from Cloudinary');
    } catch (e:any) {
      alert(e.message || 'Failed to delete second image');
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;
  if (!isLoading && isError) return <div className="text-red-500">There was an error loading the product</div>;
  if (!product) return <div className="text-red-500">Product not found</div>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Product Images */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Product Images</h3>
        <div className="grid md:grid-cols-2 gap-6 items-start">
          {/* Image 1 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Image 1 (default)</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={(e)=> setImageFile1(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {uploading && <p className="text-xs text-blue-600 mt-2 flex items-center gap-2"><span className="inline-block w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>Uploading image...</p>}
            {preview1 && !uploading && (
              <div className="relative w-40 h-40 border-2 border-gray-200 rounded-lg overflow-hidden mt-4">
                <img src={preview1} alt="Product preview" className="w-full h-full object-cover" />
                <button type="button" onClick={handleDeleteImage} className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-700 rounded-full p-1 shadow">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
            )}
          </div>

          {/* Image 2 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Image 2 (hover)</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={(e)=> setImageFile2(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {preview2 && !uploading && (
              <div className="relative w-40 h-40 border-2 border-gray-200 rounded-lg overflow-hidden mt-4">
                <img src={preview2} alt="Product preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={handleDeleteImage2}
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-700 rounded-full p-1 shadow"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Basic Information</h3>
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title <span className="text-red-500">*</span></label>
            <input
              className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter product title"
              {...register('title', { required: true })}
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">Title is required</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea 
              className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500" 
              placeholder="Enter product description" 
              rows={4}
              {...register('description')} 
            />
          </div>
        </div>
      </div>

      {/* Pricing & Inventory */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Pricing & Inventory</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
            <input 
              type="number" 
              step="0.01" 
              className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500" 
              placeholder="0.00"
              {...register('price')} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Stock Quantity</label>
            <input 
              type="number" 
              className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500" 
              placeholder="0" 
              {...register('quantity')} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 bg-white" {...register('category_id')} defaultValue={""}>
              <option value="" disabled>{catLoading ? 'Loading...' : 'Select category'}</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Product Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
            <input className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500" placeholder="Brand name" {...register('brand_name')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <input className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500" placeholder="Type" {...register('type')} />
          </div>
          {/* Primary Image URL field removed as requested */}
        </div>
      </div>

      {/* Additional Options */}
      {/* Additional options removed (not in IAddProduct) */}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        <button type="button" className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors" onClick={() => window.history.back()}>
          Cancel
        </button>
        <button 
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2" 
          type="submit" 
          disabled={submitting || uploading}
        >
          {submitting && <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
          {submitting ? 'Saving...' : uploading ? 'Uploading Image...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

export default EditProductModern;
