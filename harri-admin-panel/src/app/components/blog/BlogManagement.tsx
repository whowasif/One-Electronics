"use client";
import { useState, useMemo } from "react";
import { useGetBlogsQuery, useDeleteBlogMutation } from "@/redux/blog/blogApi";
import { useAddBlogMutation, useUpdateBlogMutation } from "@/redux/blog/blogApi";
import { notifyError, notifySuccess } from "@/utils/toast";

interface IBlogForm {
  title: string;
  blog_type?: string;
  short_details?: string;
  full_blog?: string;
  featured?: boolean | number;
  picture?: string | null;
  date?: string;
  duration?: string;
}

const BlogManagement = () => {
  const { data, isLoading } = useGetBlogsQuery();
  const blogs = (data?.blogs || data?.data || []) as any[];
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<IBlogForm>({ title: "" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imgUploading, setImgUploading] = useState(false);
  const [imgError, setImgError] = useState<string | null>(null);
  const [addBlog, { isLoading: adding }] = useAddBlogMutation();
  const [updateBlog, { isLoading: updating }] = useUpdateBlogMutation();
  const [deleteBlog] = useDeleteBlogMutation();
  const [detail, setDetail] = useState<any | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filtered = useMemo(() => {
    if (!search.trim()) return blogs;
    return blogs.filter((b) =>
      [b.title, b.blog_type, b.short_details].some((v) =>
        (v || "").toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [blogs, search]);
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
  const startEdit = (b: any) => {
    setEditingId(b.id);
    setForm({
      title: b.title || "",
      blog_type: b.blog_type || "",
      short_details: b.short_details || "",
      full_blog: b.full_blog || "",
      featured: !!b.featured,
      picture: b.picture || null,
      date: b.date || "",
      duration: b.duration || "",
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

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notifyError("Title required");
      return;
    }
    try {
      const payload: any = { ...form, featured: form.featured ? 1 : 0 };
      if (imageFile) {
        setImgUploading(true);
        const fd = new FormData();
        fd.append("file", imageFile);
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
        const r = await fetch(`${baseUrl}/cloudinary/upload`, { method: "POST", body: fd });
        if (!r.ok) throw new Error(await r.text());
        const j = await r.json();
        payload.picture = j.url;
        payload.picture_public_id = j.public_id;
        setImgUploading(false);
      }
      if (editingId) {
        await updateBlog({ id: editingId, data: payload }).unwrap();
        notifySuccess("Blog updated");
      } else {
        await addBlog(payload).unwrap();
        notifySuccess("Blog created");
      }
      clearPreview();
      setShowForm(false);
    } catch (err: any) {
      setImgUploading(false);
      notifyError(err?.data?.message || "Save failed");
    }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Delete blog?")) return;
    try {
      await deleteBlog(id).unwrap();
      notifySuccess("Deleted");
    } catch (e: any) {
      notifyError(e?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Blogs</h2>
          <p className="text-sm text-gray-600">Manage blog posts</p>
        </div>
        <button onClick={startAdd} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
          Add Blog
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
          <div className="text-center py-16 text-gray-500">No blogs</div>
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
                {paginated.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-700">{b.id}</td>
                    <td className="px-4 py-2 text-sm font-medium text-gray-900 max-w-xs truncate" title={b.title}>{b.title}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{b.blog_type || ""}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{b.featured ? "Yes" : "No"}</td>
                    <td className="px-4 py-2 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setDetail(b)} className="px-3 py-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md">View</button>
                        <button onClick={() => startEdit(b)} className="px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-md">Edit</button>
                        <button onClick={() => handleDelete(b.id)} className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md">Delete</button>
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
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 text-xs rounded border disabled:opacity-50"
            >Prev</button>
            <button
              disabled={page >= Math.ceil(filtered.length / pageSize)}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 text-xs rounded border disabled:opacity-50"
            >Next</button>
          </div>
        </div>
      )}
      {detail && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e)=>e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 flex justify-between">
              <h3 className="text-xl font-semibold text-gray-800">Blog Details</h3>
              <button onClick={() => setDetail(null)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <h4 className="text-lg font-bold">{detail.title}</h4>
              {detail.picture && <img src={detail.picture} alt={detail.title} className="w-full max-h-80 object-cover rounded" />}
              <p className="text-sm text-gray-600"><span className="font-medium">Type:</span> {detail.blog_type || '—'} | <span className="font-medium">Featured:</span> {detail.featured? 'Yes':'No'}</p>
              <div className="prose max-w-none text-sm">
                <p className="whitespace-pre-line">{detail.full_blog || detail.short_details || 'No content'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between">
              <h3 className="text-xl font-semibold text-gray-800">{editingId ? "Edit Blog" : "Add Blog"}</h3>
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
              <div className="space-y-2">
                <select
                  value={form.blog_type || ""}
                  onChange={(e) => {
                    if (e.target.value === "__add_new__") {
                      const newType = prompt("Enter new blog type:");
                      if (newType && newType.trim()) {
                        setForm({ ...form, blog_type: newType.trim() });
                      }
                    } else {
                      setForm({ ...form, blog_type: e.target.value });
                    }
                  }}
                  className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="">Select Type</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Quality">Quality</option>
                  <option value="Sales">Sales</option>
                  <option value="__add_new__">+ Add New Type</option>
                </select>
                {form.blog_type && !['Engineering', 'Manufacturing', 'Marketing', 'Quality', 'Sales'].includes(form.blog_type) && (
                  <p className="text-xs text-blue-600">Custom type: {form.blog_type}</p>
                )}
              </div>
              <textarea
                placeholder="Short details"
                value={form.short_details || ""}
                onChange={(e) => setForm({ ...form, short_details: e.target.value })}
                className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                rows={3}
              />
              <textarea
                placeholder="Full blog"
                value={form.full_blog || ""}
                onChange={(e) => setForm({ ...form, full_blog: e.target.value })}
                className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                rows={6}
              />
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Image</label>
                {(previewUrl || form.picture) && (
                  <div className="relative inline-block">
                    <img src={previewUrl || (form.picture as string)} alt="blog" className="h-24 w-40 object-cover rounded border" />
                    <button
                      type="button"
                      className="absolute -top-2 -right-2 bg-white/90 hover:bg-white text-gray-700 rounded-full p-1.5 shadow z-10"
                      onClick={async () => {
                        if (previewUrl) {
                          clearPreview();
                        } else if (form.picture) {
                          await deleteFromCloudinary(form.picture);
                          setForm(prev => ({ ...prev, picture: null }));
                          if (editingId) {
                            try { await updateBlog({ id: editingId, data: { picture: null } }).unwrap(); } catch {}
                          }
                        }
                      }}
                      aria-label="Remove image"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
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

export default BlogManagement;