"use client";
import { useState, useMemo } from "react";
import { useGetApplicationPostsQuery, useAddApplicationPostMutation, useUpdateApplicationPostMutation, useDeleteApplicationPostMutation } from "@/redux/applicationPost/applicationPostApi";
import { notifyError, notifySuccess } from "@/utils/toast";

interface IPostForm {
  title: string;
  position?: string;
  short_details?: string;
  location?: string;
  job_type?: string;
}

const ApplicationPostManagement = () => {
  const { data, isLoading } = useGetApplicationPostsQuery();
  const posts = (data?.data || []) as any[];
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<IPostForm>({ title: "" });
  const [addPost, { isLoading: adding }] = useAddApplicationPostMutation();
  const [updatePost, { isLoading: updating }] = useUpdateApplicationPostMutation();
  const [deletePost] = useDeleteApplicationPostMutation();

  // Extract unique positions and types for datalist suggestions
  const positions = useMemo(() => Array.from(new Set(posts.map(p => p.position).filter(Boolean))).sort(), [posts]);
  const jobTypes = useMemo(() => Array.from(new Set(posts.map(p => p.job_type).filter(Boolean))).sort(), [posts]);

  const filtered = useMemo(() => {
    if (!search.trim()) return posts;
    return posts.filter((p) =>
      [p.title, p.position, p.location, p.job_type].some((v) =>
        (v || "").toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [posts, search]);

  const startAdd = () => {
    setEditingId(null);
    setForm({ title: "" });
    setShowForm(true);
  };
  const startEdit = (p: any) => {
    setEditingId(p.id);
    setForm({
      title: p.title || "",
      position: p.position || "",
      short_details: p.short_details || "",
      location: p.location || "",
      job_type: p.job_type || "",
    });
    setShowForm(true);
  };
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notifyError("Title required");
      return;
    }
    try {
      const payload = { ...form };
      if (editingId) {
        await updatePost({ id: editingId, data: payload }).unwrap();
        notifySuccess("Post updated");
      } else {
        await addPost(payload).unwrap();
        notifySuccess("Post created");
      }
      setShowForm(false);
    } catch (err: any) {
      notifyError(err?.data?.message || "Save failed");
    }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Delete post?")) return;
    try {
      await deletePost(id).unwrap();
      notifySuccess("Deleted");
    } catch (e: any) {
      notifyError(e?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Job Posts</h2>
          <p className="text-sm text-gray-600">Manage application posts</p>
        </div>
        <button onClick={startAdd} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
          Add Post
        </button>
      </div>
      <div className="flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title/position/location"
          className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
        />
      </div>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No posts</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-700">{p.id}</td>
                    <td className="px-4 py-2 text-sm font-medium text-gray-900 max-w-xs truncate" title={p.title}>{p.title}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{p.position || ""}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{p.location || ""}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{p.job_type || ""}</td>
                    <td className="px-4 py-2 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => startEdit(p)} className="px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-md">Edit</button>
                        <button onClick={() => handleDelete(p.id)} className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between">
              <h3 className="text-xl font-semibold text-gray-800">{editingId ? "Edit Post" : "Add Post"}</h3>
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
                  placeholder="Position"
                  value={form.position || ""}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  list="position-options"
                  className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
                <datalist id="position-options">
                  {positions.map((pos: string) => (<option key={pos} value={pos} />))}
                </datalist>
              </div>
              <input
                placeholder="Location"
                value={form.location || ""}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
              <div>
                <input
                  placeholder="Job Type"
                  value={form.job_type || ""}
                  onChange={(e) => setForm({ ...form, job_type: e.target.value })}
                  list="job-type-options"
                  className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
                <datalist id="job-type-options">
                  {jobTypes.map((type: string) => (<option key={type} value={type} />))}
                </datalist>
              </div>
              <textarea
                placeholder="Short details"
                value={form.short_details || ""}
                onChange={(e) => setForm({ ...form, short_details: e.target.value })}
                className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                rows={4}
              />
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

export default ApplicationPostManagement;