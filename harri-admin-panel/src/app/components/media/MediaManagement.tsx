"use client";
import React, { useState, useMemo, useEffect } from "react";
import { useGetMediaItemsQuery, useDeleteMediaItemMutation, useAddMediaItemMutation, useUpdateMediaItemMutation } from "@/redux/media/mediaApi";
import { notifyError, notifySuccess } from "@/utils/toast";

interface IMediaForm {
  title: string;
  media_type?: string;
  short_details?: string;
  full_news?: string;
  featured?: boolean | number;
  image?: string | null;
  date?: string;
}

const MediaManagement = () => {
  const { data, isLoading } = useGetMediaItemsQuery();
  const items = (data?.media || data?.data || []) as any[];
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<IMediaForm>({ title: "" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [addItem, { isLoading: adding }] = useAddMediaItemMutation();
  const [updateItem, { isLoading: updating }] = useUpdateMediaItemMutation();
  const [deleteItem] = useDeleteMediaItemMutation();
  const [detail, setDetail] = useState<any | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [imgUploading, setImgUploading] = useState(false);
  const [imgError, setImgError] = useState<string | null>(null);
  const [types, setTypes] = useState<string[]>([]);

  // Load media types from backend
  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
    fetch(`${baseUrl}/media/types`).then(async r => {
      if (!r.ok) return;
      const j = await r.json();
      const list = Array.isArray(j?.data) ? j.data : (Array.isArray(j) ? j : []);
      setTypes(list.filter((t:any)=>typeof t === 'string'));
    }).catch(()=>{});
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    return items.filter((b) =>
      [b.title, b.media_type, b.short_details].some((v) =>
        (v || "").toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [items, search]);
  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const startAdd = () => {
    setEditingId(null);
    setForm({ title: "" });
    setImageFile(null);
    setPreviewUrl(null);
    setShowForm(true);
  };
  const startEdit = (m: any) => {
    setEditingId(m.id);
    setForm({
      title: m.title || "",
      media_type: m.media_type || "",
      short_details: m.short_details || "",
      full_news: m.full_news || "",
      featured: !!m.featured,
      image: m.image || null,
      date: m.date || "",
    });
    setImageFile(null);
    setPreviewUrl(null);
    setShowForm(true);
  };
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgError(null);
    setImageFile(file);
    const obj = URL.createObjectURL(file);
    setPreviewUrl(obj);
  };
  const clearPreview = () => {
    setImageFile(null);
    setPreviewUrl(null);
  };
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notifyError("Title required");
      return;
    }
    if (!form.media_type || !String(form.media_type).trim()) {
      notifyError("Type is required");
      return;
    }
    try {
      const payload: any = { ...form, featured: form.featured ? 1 : 0 };
      if (!payload.date || !String(payload.date).trim()) {
        payload.date = null;
      }
      if (imageFile) {
        setImgUploading(true);
        const fd = new FormData();
        fd.append("file", imageFile);
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
        const r = await fetch(`${baseUrl}/cloudinary/upload`, { method: "POST", body: fd });
        if (!r.ok) throw new Error(await r.text());
        const j = await r.json();
        payload.image = j.url;
        payload.image_public_id = j.public_id;
      }
      if (editingId) {
        await updateItem({ id: editingId, data: payload }).unwrap();
        notifySuccess("Media updated");
      } else {
        await addItem(payload).unwrap();
        notifySuccess("Media created");
      }
      clearPreview();
      setShowForm(false);
    } catch (err: any) {
      notifyError(err?.data?.message || "Save failed");
    }
  };
  const deleteFromCloudinary = async (url?: string) => {
    if (!url) return;
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
    const extractPublicId = (u: string) => {
      const m = u.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)(?:\.[a-zA-Z0-9]+)?/);
      return m?.[1];
    };
    const pid = extractPublicId(url);
    if (!pid) return;
    try {
      await fetch(`${baseUrl}/cloudinary/delete`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ public_id: pid }) });
    } catch {}
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Delete item?")) return;
    try {
      await deleteItem(id).unwrap();
      notifySuccess("Deleted");
    } catch (e: any) {
      notifyError(e?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Media</h2>
          <p className="text-sm text-gray-600">Manage media items</p>
        </div>
        <button onClick={startAdd} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
          Add Media
        </button>
      </div>
      <div className="flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title/type/details"
          className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
        />
      </div>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No media items</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Featured</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paginated.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-700">{m.id}</td>
                    <td className="px-4 py-2 text-sm font-medium text-gray-900 max-w-xs truncate" title={m.title}>{m.title}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{m.media_type || ""}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{m.featured ? "Yes" : "No"}</td>
                    <td className="px-4 py-2 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setDetail(m)} className="px-3 py-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md">View</button>
                        <button onClick={() => startEdit(m)} className="px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-md">Edit</button>
                        <button onClick={() => handleDelete(m.id)} className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {filtered.length > pageSize && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-gray-600">Page {page} of {Math.ceil(filtered.length / pageSize)}</p>
          <div className="flex gap-2">
            <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="px-3 py-1 text-xs rounded border disabled:opacity-50">Prev</button>
            <button disabled={page>=Math.ceil(filtered.length/pageSize)} onClick={()=>setPage(p=>p+1)} className="px-3 py-1 text-xs rounded border disabled:opacity-50">Next</button>
          </div>
        </div>
      )}
      {detail && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e)=>e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 flex justify-between">
              <h3 className="text-xl font-semibold text-gray-800">Media Details</h3>
              <button onClick={() => setDetail(null)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <h4 className="text-lg font-bold">{detail.title}</h4>
              {detail.image && <img src={detail.image} alt={detail.title} className="w-full max-h-80 object-cover rounded" />}
              <p className="text-sm text-gray-600"><span className="font-medium">Type:</span> {detail.media_type || '—'} | <span className="font-medium">Featured:</span> {detail.featured? 'Yes':'No'}</p>
              <div className="prose max-w-none text-sm">
                <p className="whitespace-pre-line">{detail.full_news || detail.short_details || 'No content'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between">
              <h3 className="text-xl font-semibold text-gray-800">{editingId ? "Edit Media" : "Add Media"}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <input
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                required
              />
              <div>
                <input
                  placeholder="Type"
                  value={form.media_type || ""}
                  onChange={(e) => setForm({ ...form, media_type: e.target.value })}
                  list="media-types"
                  className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  required
                />
                <datalist id="media-types">
                  {types.map((t:string) => (<option key={t} value={t} />))}
                </datalist>
              </div>
              <textarea
                placeholder="Short details"
                value={form.short_details || ""}
                onChange={(e) => setForm({ ...form, short_details: e.target.value })}
                className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                rows={3}
              />
              <textarea
                placeholder="Full news"
                value={form.full_news || ""}
                onChange={(e) => setForm({ ...form, full_news: e.target.value })}
                className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                rows={6}
              />
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Image</label>
                {(previewUrl || form.image) && (
                  <div className="relative inline-block">
                    <img src={previewUrl || (form.image as string)} alt="media" className="h-24 w-40 object-cover rounded border" />
                    <button
                      type="button"
                      className="absolute -top-2 -right-2 bg-white/80 hover:bg-white text-gray-700 rounded-full p-1 shadow"
                      onClick={async () => {
                        if (previewUrl) {
                          clearPreview();
                        } else if (form.image) {
                          await deleteFromCloudinary(form.image);
                          setForm(prev => ({ ...prev, image: null }));
                          if (editingId) {
                            try { await updateItem({ id: editingId, data: { image: null } }).unwrap(); } catch {}
                          }
                        }
                      }}
                      aria-label="Remove image"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleImageChange} />
                {imgUploading && <p className="text-xs text-blue-600">Uploading...</p>}
                {imgError && <p className="text-xs text-red-600">{imgError}</p>}
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={!!form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured
              </label>
              <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg">Cancel</button>
                <button
                  type="submit"
                  disabled={adding || updating}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
                >
                  {adding || updating ? "Saving..." : editingId ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaManagement;