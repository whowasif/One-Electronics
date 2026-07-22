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
  is_featured?: boolean;
};

const EditProductModern = ({ id }: { id: string }) => {
  const router = useRouter();
  const { data: product, isError, isLoading } = useGetProductQuery(id);
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<EditValues>();
  const [imageFile1, setImageFile1] = useState<File | null>(null);
  const [imageFile2, setImageFile2] = useState<File | null>(null);
  const [preview1, setPreview1] = useState<string | undefined>(undefined);
  const [preview2, setPreview2] = useState<string | undefined>(undefined);
  const [currentPublicId1, setCurrentPublicId1] = useState<string | undefined>(undefined);
  const [currentPublicId2, setCurrentPublicId2] = useState<string | undefined>(undefined);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | undefined>(undefined);
  const [videoPublicId, setVideoPublicId] = useState<string | undefined>(undefined);
  const [videoObjectUrl, setVideoObjectUrl] = useState<string | null>(null);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviewUrls, setGalleryPreviewUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const [categories, setCategories] = useState<Array<{id:number; name:string}>>([]);
  const [catLoading, setCatLoading] = useState(false);

  // Category-based spec template (dynamic specifications)
  const [specTemplateFields, setSpecTemplateFields] = useState<any[]>([]);
  const [specTemplateValues, setSpecTemplateValues] = useState<Record<string, any>>({});
  const [specTemplateLoading, setSpecTemplateLoading] = useState(false);
  const [existingSpecsFromProduct, setExistingSpecsFromProduct] = useState<Record<string, any>>({});

  const selectedCategoryId = watch('category_id');

  const onVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    console.log('=== EDIT PRODUCT VIDEO SELECTED ===');
    console.log('Product ID:', id);
    console.log('Selected video file:', file ? {
      name: file.name,
      sizeBytes: file.size,
      sizeMB: Number((file.size / (1024 * 1024)).toFixed(2)),
      type: file.type,
    } : null);

    if (!file) return;
    setVideoFile(file);

    // Local preview (before upload)
    try {
      if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
      const obj = URL.createObjectURL(file);
      setVideoObjectUrl(obj);
      setVideoPreview(obj);
      // Reset public id until upload succeeds
      setVideoPublicId(undefined);
      console.log('Local video preview URL created');
    } catch (err) {
      console.error('Failed creating local video preview URL:', err);
    }
  };

  // Cleanup local object URL (avoid memory leaks)
  useEffect(() => {
    return () => {
      if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    };
  }, [videoObjectUrl]);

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
        is_featured: Boolean(p.is_featured ?? p.isFeatured ?? p.featured ?? false),
      });
      setPreview1(image1);
      setPreview2(image2);
      if (p.image_public_id) {
        setCurrentPublicId1(p.image_public_id);
      }
      const existingVideoUrl =
        p.video_url ??
        p.videoUrl ??
        p?.specs?.video_url ??
        p?.specs?.videoUrl;
      const existingVideoPublicId =
        p.video_public_id ??
        p.videoPublicId ??
        p?.specs?.video_public_id ??
        p?.specs?.videoPublicId;

      if (existingVideoUrl) {
        setVideoPreview(existingVideoUrl);
      }
      if (existingVideoPublicId) {
        setVideoPublicId(existingVideoPublicId);
      }

      // Prefill gallery images from specs
      if (Array.isArray(p.relatedImages)) {
        setGalleryUrls(p.relatedImages.slice(0, 10));
      } else {
        setGalleryUrls([]);
      }

      // Prefill dynamic spec values from product specs (template will map these later)
      if (p?.specs && typeof p.specs === 'object' && !Array.isArray(p.specs)) {
        setExistingSpecsFromProduct(p.specs);
      } else {
        setExistingSpecsFromProduct({});
      }
    }
  }, [product, reset]);

  const onGalleryFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = Math.max(0, 10 - (galleryUrls.length + galleryFiles.length));
    const next = files.slice(0, remaining);
    if (next.length === 0) {
      console.warn('Gallery image limit reached (10).');
      return;
    }

    const newPreviews = next.map((f) => URL.createObjectURL(f));
    setGalleryFiles((prev) => [...prev, ...next]);
    setGalleryPreviewUrls((prev) => [...prev, ...newPreviews]);
    e.target.value = '';
  };

  const removeExistingGalleryUrlAt = (index: number) => {
    setGalleryUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNewGalleryFileAt = (index: number) => {
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviewUrls((prev) => {
      const url = prev[index];
      if (url) URL.revokeObjectURL(url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const clearNewGallerySelection = () => {
    galleryPreviewUrls.forEach((u) => URL.revokeObjectURL(u));
    setGalleryFiles([]);
    setGalleryPreviewUrls([]);
  };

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

  // Load spec template when category changes (and prefill values from product.specs)
  useEffect(() => {
    const catId = selectedCategoryId ? String(selectedCategoryId) : '';
    if (!catId || !baseUrl) {
      setSpecTemplateFields([]);
      setSpecTemplateValues({});
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setSpecTemplateLoading(true);
        const res = await fetch(`${baseUrl}/category/${catId}/spec-template`, {
          headers: { Accept: 'application/json' },
        });
        const j = await res.json();
        const fields = Array.isArray(j?.data?.fields) ? j.data.fields : [];
        if (cancelled) return;
        setSpecTemplateFields(fields);
        setSpecTemplateValues((prev) => {
          const next: Record<string, any> = { ...prev };
          for (const f of fields) {
            const key = String(f.key ?? '').trim();
            if (!key) continue;
            if (existingSpecsFromProduct && Object.prototype.hasOwnProperty.call(existingSpecsFromProduct, key)) {
              next[key] = existingSpecsFromProduct[key];
              continue;
            }
            if (next[key] === undefined) {
              next[key] = f.type === 'boolean' ? false : '';
            }
          }
          // remove values for keys no longer in template
          const allowed = new Set(fields.map((f: any) => String(f.key ?? '').trim()).filter(Boolean));
          Object.keys(next).forEach((k) => { if (!allowed.has(k)) delete next[k]; });
          return next;
        });
      } catch {
        if (!cancelled) {
          setSpecTemplateFields([]);
          setSpecTemplateValues({});
        }
      } finally {
        if (!cancelled) setSpecTemplateLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedCategoryId, baseUrl, existingSpecsFromProduct]);

  const onSubmit = async (values: EditValues) => {
    console.log('=== EDIT PRODUCT SUBMISSION START ===');
    console.log('Product ID:', id);
    console.log('Form Values:', values);
    console.log('Selected Files:', {
      image1: imageFile1?.name,
      image2: imageFile2?.name,
      video: videoFile?.name,
    });
    console.log('Existing Previews:', {
      preview1,
      preview2,
      videoPreview,
      videoPublicId,
    });
    console.log('API Base URL:', baseUrl);

    const safeReadErrorBody = async (res: Response) => {
      const ct = res.headers.get('content-type') || '';
      try {
        if (ct.includes('application/json')) {
          const j = await res.json();
          return JSON.stringify(j);
        }
      } catch {
        // ignore and fall back to text
      }
      try {
        return await res.text();
      } catch {
        return '<unable to read response body>';
      }
    };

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
        is_featured: values.is_featured === true,
      };

      // Attach dynamic category specs (template-driven)
      if (specTemplateFields.length > 0) {
        const specsPayload: any = {};
        for (const f of specTemplateFields) {
          const key = String(f?.key ?? '').trim();
          if (!key) continue;
          specsPayload[key] = specTemplateValues?.[key];
        }
        payload.specs = specsPayload;
        console.log('Dynamic specs payload added:', payload.specs);
      }

      console.log('Initial Payload (before uploads):', payload);
      // Upload any changed images and construct image_url map
      let img1 = preview1 ?? values.image;
      let img2 = preview2;
      let videoUrl = videoPreview;
      let videoPublicIdLocal = videoPublicId;
      let relatedImagesLocal: string[] = [...galleryUrls];

      if (imageFile1 || imageFile2 || videoFile || galleryFiles.length > 0) {
        setUploading(true);
        if (imageFile1) {
          console.log('Uploading Image 1:', imageFile1.name, `(${imageFile1.size} bytes)`);
          const fd1 = new FormData();
          fd1.append('file', imageFile1);
          const up1 = await fetch(`${baseUrl}/cloudinary/upload`, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: fd1,
          });
          console.log('Image 1 Response Status:', up1.status, up1.statusText);
          if (!up1.ok) {
            const errBody = await safeReadErrorBody(up1);
            console.error('Image 1 Upload Error:', errBody);
            throw new Error(errBody);
          }
          const j1 = await up1.json();
          console.log('Image 1 Upload Success:', j1);
          img1 = j1.url;
          setCurrentPublicId1(j1.public_id);
        }
        if (imageFile2) {
          console.log('Uploading Image 2:', imageFile2.name, `(${imageFile2.size} bytes)`);
          const fd2 = new FormData();
          fd2.append('file', imageFile2);
          const up2 = await fetch(`${baseUrl}/cloudinary/upload`, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: fd2,
          });
          console.log('Image 2 Response Status:', up2.status, up2.statusText);
          if (!up2.ok) {
            const errBody = await safeReadErrorBody(up2);
            console.error('Image 2 Upload Error:', errBody);
            throw new Error(errBody);
          }
          const j2 = await up2.json();
          console.log('Image 2 Upload Success:', j2);
          img2 = j2.url;
          setCurrentPublicId2(j2.public_id);
        }
        if (videoFile) {
          console.log('Uploading Video:', videoFile.name, `(${videoFile.size} bytes)`);
          try {
            const fdVideo = new FormData();
            fdVideo.append('file', videoFile);
            const upVideo = await fetch(`${baseUrl}/cloudinary/upload-video`, {
              method: 'POST',
              headers: { Accept: 'application/json' },
              body: fdVideo,
            });
            console.log('Video Upload Response Status:', upVideo.status, upVideo.statusText);
            if (!upVideo.ok) {
              const errBody = await safeReadErrorBody(upVideo);
              console.error('Video Upload Error:', errBody);
              alert(`Video upload failed; saving without video.\n${errBody}`);
            } else {
              const jVideo = await upVideo.json();
              console.log('Video Upload Success:', jVideo);
              videoUrl = jVideo.url;
              videoPublicIdLocal = jVideo.public_id;
              setVideoPublicId(jVideo.public_id);
              // Replace local preview (if any) with the real hosted URL
              setVideoPreview(jVideo.url);
              if (videoObjectUrl) {
                URL.revokeObjectURL(videoObjectUrl);
                setVideoObjectUrl(null);
              }
            }
          } catch (e: any) {
            console.error('Video upload threw:', e);
            alert(`Video upload failed; saving without video.\n${e?.message || e}`);
          }
        }

        if (galleryFiles.length > 0) {
          console.log(`Uploading Gallery Images: ${galleryFiles.length} file(s)`);
          const uploaded: string[] = [];
          for (const [idx, file] of galleryFiles.entries()) {
            console.log(`Uploading Gallery Image ${idx + 1}:`, file.name, `(${file.size} bytes)`);
            const fd = new FormData();
            fd.append('file', file);
            const upRes = await fetch(`${baseUrl}/cloudinary/upload`, {
              method: 'POST',
              headers: { Accept: 'application/json' },
              body: fd,
            });
            console.log(`Gallery Image ${idx + 1} Response Status:`, upRes.status, upRes.statusText);
            if (!upRes.ok) {
              const errBody = await safeReadErrorBody(upRes);
              console.error(`Gallery Image ${idx + 1} Upload Error:`, errBody);
              throw new Error(errBody);
            }
            const j = await upRes.json();
            console.log(`Gallery Image ${idx + 1} Upload Success:`, j);
            if (j?.url) uploaded.push(j.url);
          }
          relatedImagesLocal = [...relatedImagesLocal, ...uploaded].slice(0, 10);
          console.log('Gallery URLs (merged):', relatedImagesLocal);
        }
        setUploading(false);
      }

      if (img1 || img2) {
        payload.image_url = {
          image_1: img1 || img2 || "",
          image_2: img2 || null,
        };
        payload.image = img1 || img2 || "";
        console.log('Image URLs added to payload:', payload.image_url);
      }
      if (videoUrl) {
        payload.video_url = videoUrl;
        if (videoPublicIdLocal) {
          payload.video_public_id = videoPublicIdLocal;
        }
        console.log('Video fields added to payload:', { video_url: videoUrl, video_public_id: videoPublicIdLocal });
      }

      payload.relatedImages = relatedImagesLocal.slice(0, 10);
      console.log('relatedImages added to payload:', payload.relatedImages);

      console.log('=== FINAL PAYLOAD TO BACKEND ===');
      console.log(JSON.stringify(payload, null, 2));

      const res = await fetch(`${baseUrl}/products/edit-product/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });

      console.log('Backend Response Status:', res.status, res.statusText);
      if (!res.ok) {
        const errBody = await safeReadErrorBody(res);
        console.error('Backend Error Response:', errBody);
        throw new Error(`Update failed: ${res.status} ${errBody}`);
      }

      try {
        const okJson = await res.json();
        console.log('Backend Success Response:', okJson);
      } catch {
        console.log('Backend Success Response: <non-json>');
      }

      alert('Product updated successfully!');
      // Clear only the newly-selected gallery files after a successful save
      clearNewGallerySelection();
      // Ensure uploading flag is cleared in success path
      setUploading(false);
      // Refresh the current route so updated data is loaded
      router.refresh();
    } catch (e:any) {
      console.error('=== EDIT SUBMISSION ERROR ===');
      console.error('Error Message:', e?.message);
      console.error('Full Error:', e);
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

  const handleDeleteVideo = async () => {
    let pubId = videoPublicId;
    const extractPublicId = (url?: string) => {
      if (!url) return undefined;
      try {
        const m = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
        return m?.[1];
      } catch { return undefined; }
    };
    if (!pubId) pubId = extractPublicId(videoPreview);
    if (!pubId) {
      setVideoFile(null);
      setVideoPreview(undefined);
      if (videoObjectUrl) {
        URL.revokeObjectURL(videoObjectUrl);
        setVideoObjectUrl(null);
      }
      return;
    }
    try {
      const del = await fetch(`${baseUrl}/cloudinary/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public_id: pubId, resource_type: 'video' })
      });
      if (!del.ok) throw new Error(await del.text());
      setVideoPreview(undefined);
      setVideoFile(null);
      setVideoPublicId(undefined);
      if (videoObjectUrl) {
        URL.revokeObjectURL(videoObjectUrl);
        setVideoObjectUrl(null);
      }
      // Persist clearing on server
      await fetch(`${baseUrl}/products/edit-product/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_url: null, video_public_id: null })
      });
      alert('Video deleted from Cloudinary');
    } catch (e:any) {
      alert(e.message || 'Failed to delete video');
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

        {/* Gallery Images */}
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Gallery Images (up to 10)</h4>

          {(galleryUrls.length > 0 || galleryPreviewUrls.length > 0) ? (
            <div className="grid grid-cols-5 gap-2">
              {galleryUrls.map((src, idx) => (
                <div key={`${src}-${idx}`} className="relative aspect-square rounded-md overflow-hidden border border-gray-200">
                  <img src={src} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingGalleryUrlAt(idx)}
                    className="absolute top-1 right-1 bg-white/80 hover:bg-white text-gray-700 rounded-full p-1 shadow"
                    aria-label="Remove gallery image"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
                </div>
              ))}
              {galleryPreviewUrls.map((src, idx) => (
                <div key={`${src}-${idx}`} className="relative aspect-square rounded-md overflow-hidden border border-gray-200">
                  <img src={src} alt={`New gallery ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewGalleryFileAt(idx)}
                    className="absolute top-1 right-1 bg-white/80 hover:bg-white text-gray-700 rounded-full p-1 shadow"
                    aria-label="Remove new gallery image"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center text-xs text-gray-500">
              No gallery images
            </div>
          )}

          <div className="mt-3 flex items-center gap-3">
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white text-sm font-medium rounded-md cursor-pointer hover:bg-neutral-800 border border-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-black shadow-sm w-fit">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={onGalleryFilesChange}
                disabled={uploading || (galleryUrls.length + galleryFiles.length) >= 10}
              />
              Add Photos
            </label>
            <p className="text-xs text-gray-600">
              {Math.min(10, galleryUrls.length + galleryFiles.length)}/10 selected
            </p>
          </div>
        </div>
      </div>

      {/* Product Video */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Product Video</h3>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Upload a product demonstration video (optional)</p>
          
          {videoPreview ? (
            <div className="bg-gray-100 rounded-lg border-2 border-gray-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zm4 2v4h8V8H6z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {videoFile ? videoFile.name : 'Current video'}
                  </p>
                  {videoFile && <p className="text-xs text-gray-600">{(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>}
                  {videoPreview && (
                    <div className="mt-3">
                      <video
                        className="w-full max-w-md rounded-lg border border-gray-200"
                        controls
                        preload="metadata"
                        src={videoPreview}
                      />
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleDeleteVideo}
                className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-600 font-medium rounded-lg text-sm transition-colors duration-200"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-red-400 transition-colors duration-300">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-600 mb-1">No video uploaded</p>
              <p className="text-xs text-gray-500">MP4, WebM, or OGG • Max 50MB</p>
            </div>
          )}

          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white text-sm font-medium rounded-md cursor-pointer hover:bg-neutral-800 border border-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-black shadow-sm w-fit">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <input
              type="file"
              accept="video/mp4,video/webm,video/ogg"
              className="hidden"
              onChange={onVideoFileChange}
              disabled={uploading}
            />
            {uploading ? "Uploading..." : "Choose Video"}
          </label>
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

      {/* Category Specifications (Template-based) */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Category Specifications</h3>
          {specTemplateLoading && (
            <p className="text-xs text-gray-500">Loading template...</p>
          )}
        </div>

        {!specTemplateLoading && specTemplateFields.length === 0 ? (
          <p className="text-sm text-gray-600">No specification template for this category.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {specTemplateFields.map((f, idx) => {
              const key = String(f?.key ?? '').trim();
              const label = String(f?.label ?? key);
              const type = String(f?.type ?? 'text');
              const required = !!f?.required;
              const value = specTemplateValues?.[key];

              if (!key) return null;

              return (
                <div key={`${key}-${idx}`}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {label} {required ? <span className="text-red-500">*</span> : null}
                  </label>

                  {type === 'textarea' ? (
                    <textarea
                      className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      rows={3}
                      value={value ?? ''}
                      onChange={(e) => setSpecTemplateValues((prev) => ({ ...prev, [key]: e.target.value }))}
                    />
                  ) : type === 'boolean' ? (
                    <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={!!value}
                        onChange={(e) => setSpecTemplateValues((prev) => ({ ...prev, [key]: e.target.checked }))}
                      />
                      <span>{label}</span>
                    </label>
                  ) : type === 'select' ? (
                    <select
                      className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 bg-white"
                      value={value ?? ''}
                      onChange={(e) => setSpecTemplateValues((prev) => ({ ...prev, [key]: e.target.value }))}
                    >
                      <option value="">Select...</option>
                      {(Array.isArray(f?.options) ? f.options : []).map((opt: any, oidx: number) => (
                        <option key={`${key}-opt-${oidx}`} value={String(opt)}>
                          {String(opt)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={type === 'number' ? 'number' : 'text'}
                      className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      value={value ?? ''}
                      onChange={(e) => {
                        const v = type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value;
                        setSpecTemplateValues((prev) => ({ ...prev, [key]: v }));
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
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
          <div className="flex items-center mt-6">
            <label className="inline-flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" className="h-4 w-4" {...register('is_featured')} />
              <span>Featured</span>
            </label>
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
