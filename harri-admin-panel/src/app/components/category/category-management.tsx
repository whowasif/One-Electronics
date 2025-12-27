"use client";
import React, { useState, useEffect } from "react";
import { notifySuccess, notifyError } from "@/utils/toast";

type Category = {
  id: number;
  name: string;
  description: string | null;
  picture: string | null;
  created_at: string;
  updated_at: string;
};

type SpecTemplateField = {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'boolean' | 'textarea';
  required?: boolean;
  options?: string[];
  optionsText?: string; // UI-only
};

const fetchWithTimeout = async (input: RequestInfo | URL, init?: RequestInit, timeoutMs = 60000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...(init || {}), signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
};

const CategoryManagement = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form state
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formPicture, setFormPicture] = useState<File | null>(null);
  const [uploadedPictureUrl, setUploadedPictureUrl] = useState("");
  const [removeExistingPicture, setRemoveExistingPicture] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [templateFields, setTemplateFields] = useState<SpecTemplateField[]>([]);
  const [templateLoading, setTemplateLoading] = useState(false);

  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";

  useEffect(() => {
    fetchCategories();
  }, []);

  // Auto-preview image when selected (no upload yet)
  useEffect(() => {
    // Selecting a file should never imply a background upload in this screen.
    setUploading(false);
    if (!formPicture) {
      setUploadedPictureUrl("");
      return;
    }
    const obj = URL.createObjectURL(formPicture);
    setUploadedPictureUrl(obj);
    return () => URL.revokeObjectURL(obj);
  }, [formPicture]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/category/show`);
      if (!res.ok) throw new Error(`Failed to fetch categories`);
      const data = await res.json();
      setCategories(data.categories || data.data || []);
    } catch (e: any) {
      notifyError(e.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormName("");
    setFormDescription("");
    setFormPicture(null);
    setUploadedPictureUrl("");
    setUploading(false);
    setRemoveExistingPicture(false);
    setTemplateFields([]);
    setShowForm(true);
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setFormName(cat.name);
    setFormDescription(cat.description || "");
    setFormPicture(null);
    setUploadedPictureUrl(cat.picture || "");
    setUploading(false);
    setRemoveExistingPicture(false);
    // Load spec template for this category
    (async () => {
      try {
        setTemplateLoading(true);
        const res = await fetch(`${baseUrl}/category/${cat.id}/spec-template`, {
          headers: { Accept: 'application/json' },
        });
        const j = await res.json();
        const fields = Array.isArray(j?.data?.fields) ? j.data.fields : [];
        setTemplateFields(
          fields.map((f: any) => ({
            key: String(f.key ?? ''),
            label: String(f.label ?? ''),
            type: (f.type ?? 'text') as SpecTemplateField['type'],
            required: !!f.required,
            options: Array.isArray(f.options) ? f.options.map(String) : [],
            optionsText: Array.isArray(f.options) ? f.options.map(String).join(', ') : '',
          }))
        );
      } catch {
        setTemplateFields([]);
      } finally {
        setTemplateLoading(false);
      }
    })();
    setShowForm(true);
  };

  const addTemplateField = () => {
    setTemplateFields((prev) => [
      ...prev,
      { key: '', label: '', type: 'text', required: false, options: [], optionsText: '' },
    ]);
  };

  const updateTemplateField = (index: number, patch: Partial<SpecTemplateField>) => {
    setTemplateFields((prev) => prev.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  };

  const removeTemplateField = (index: number) => {
    setTemplateFields((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      notifyError("Category name is required");
      return;
    }

    setSubmitting(true);
    try {
      let finalUrl = removeExistingPicture ? null : (uploadedPictureUrl || null);
      let finalPublicId: string | undefined;
      // Upload image only now if user selected a new file
      if (formPicture) {
        setUploading(true);
        const fd = new FormData();
        fd.append('file', formPicture);
        const r = await fetchWithTimeout(`${baseUrl}/cloudinary/upload`, { method: 'POST', body: fd }, 60000);
        if (!r.ok) throw new Error(await r.text());
        const j = await r.json();
        finalUrl = j.url;
        finalPublicId = j.public_id;
        setUploading(false);
      }

      const payload = {
        name: formName.trim(),
        description: formDescription.trim() || null,
        picture: finalUrl,
        // @ts-ignore
        picture_public_id: removeExistingPicture ? null : finalPublicId,
      };

      let res;
      if (editingId) {
        // Update existing
        res = await fetch(`${baseUrl}/category/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        // Create new
        res = await fetch(`${baseUrl}/category/add`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Failed to ${editingId ? 'update' : 'create'} category`);
      }

      const savedJson = await res.json().catch(() => null);
      const savedCategoryId = editingId || savedJson?.id;

      // Persist spec template (best-effort; don't block category save)
      if (savedCategoryId) {
        const cleaned = templateFields
          .map((f) => {
            const key = String(f.key || '').trim();
            const label = String(f.label || '').trim();
            const type = (f.type || 'text') as SpecTemplateField['type'];
            const required = !!f.required;
            const options = String(f.optionsText || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            const out: any = { key, label, type, required };
            if (type === 'select') out.options = options;
            return out;
          })
          .filter((f) => f.key && f.label);

        // Only save when there is at least one field; controller requires non-empty array.
        if (cleaned.length > 0) {
          try {
            const tr = await fetch(`${baseUrl}/category/${savedCategoryId}/spec-template`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ fields: cleaned }),
            });
            if (!tr.ok) {
              const txt = await tr.text().catch(() => '');
              throw new Error(txt || 'Template save failed');
            }
          } catch (e: any) {
            notifyError(e?.message || 'Category saved but spec template failed to save');
          }
        }
      }

      notifySuccess(editingId ? "Category updated successfully" : "Category created successfully");
      setShowForm(false);
      setUploading(false);
      setRemoveExistingPicture(false);
      fetchCategories();
    } catch (e: any) {
      notifyError(e.message || "Failed to save category");
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  const handleRemovePicture = () => {
    setFormPicture(null);
    setUploadedPictureUrl("");
    setUploading(false);
    if (editingId) setRemoveExistingPicture(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    
    try {
      const res = await fetch(`${baseUrl}/category/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error("Failed to delete category");
      notifySuccess("Category deleted successfully");
      fetchCategories();
    } catch (e: any) {
      notifyError(e.message || "Failed to delete category");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Category Management</h2>
          <p className="text-sm text-gray-600 mt-1">Manage your product categories</p>
        </div>
        <button 
          onClick={handleAddNew}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Category
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800">
                {editingId ? "Edit Category" : "Add New Category"}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Enter category name"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Enter category description"
                  rows={3}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category Image</label>
                <div className="space-y-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setRemoveExistingPicture(false);
                      setFormPicture(e.target.files?.[0] || null);
                    }}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {uploading && (
                    <p className="text-xs text-blue-600 flex items-center gap-2">
                      <span className="inline-block w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                      Uploading image...
                    </p>
                  )}
                  {uploadedPictureUrl && !uploading && (
                    <div className="relative w-32 h-32 border-2 border-gray-200 rounded-lg overflow-hidden">
                      <div className="absolute inset-0 bg-gray-100 flex flex-col items-center justify-center text-gray-400">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-[10px] mt-1">Preview unavailable</span>
                      </div>
                      <img
                        src={uploadedPictureUrl}
                        alt="Category preview"
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          // If the network blocks Cloudinary, don't show a broken image icon.
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleRemovePicture}
                        className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-700 rounded-full p-1 shadow"
                        aria-label="Remove picture"
                        title="Remove picture"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-800">Specification Template</label>
                    <p className="text-xs text-gray-500 mt-1">These fields will appear dynamically when adding/editing products in this category.</p>
                  </div>
                  <button
                    type="button"
                    onClick={addTemplateField}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium shrink-0"
                  >
                    + Add Field
                  </button>
                </div>

                {templateLoading ? (
                  <p className="text-xs text-gray-500 mt-3">Loading template…</p>
                ) : templateFields.length === 0 ? (
                  <div className="mt-3">
                    <p className="text-xs text-gray-500">No template fields yet.</p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {templateFields.map((f, idx) => (
                      <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start border border-gray-200 rounded-lg p-3">
                        <div className="md:col-span-3">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Key</label>
                          <input
                            value={f.key}
                            onChange={(e) => updateTemplateField(idx, { key: e.target.value })}
                            className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            placeholder="e.g. voltage"
                          />
                        </div>
                        <div className="md:col-span-4">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Label</label>
                          <input
                            value={f.label}
                            onChange={(e) => updateTemplateField(idx, { label: e.target.value })}
                            className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            placeholder="e.g. Voltage"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                          <select
                            value={f.type}
                            onChange={(e) => updateTemplateField(idx, { type: e.target.value as any })}
                            className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 bg-white"
                          >
                            <option value="text">Text</option>
                            <option value="number">Number</option>
                            <option value="textarea">Textarea</option>
                            <option value="select">Select</option>
                            <option value="boolean">Boolean</option>
                          </select>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-3 md:justify-end">
                          <label className="inline-flex items-center gap-2 text-xs text-gray-700">
                            <input
                              type="checkbox"
                              checked={!!f.required}
                              onChange={(e) => updateTemplateField(idx, { required: e.target.checked })}
                            />
                            Required
                          </label>
                          <button
                            type="button"
                            onClick={() => removeTemplateField(idx)}
                            className="px-3 py-2 text-xs bg-red-50 hover:bg-red-100 text-red-700 rounded-md"
                          >
                            Remove
                          </button>
                        </div>

                        {f.type === 'select' && (
                          <div className="md:col-span-12">
                            <label className="block text-xs font-medium text-gray-600 mb-1">Options (comma separated)</label>
                            <input
                              value={f.optionsText || ''}
                              onChange={(e) => updateTemplateField(idx, { optionsText: e.target.value })}
                              className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                              placeholder="e.g. 220V, 110V"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setUploading(false); setSubmitting(false); }}
                  className="px-5 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {submitting && <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
                  {submitting ? "Saving..." : editingId ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Categories Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-lg font-medium">No categories yet</p>
            <p className="text-sm mt-1">Get started by adding your first category</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{cat.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {cat.picture ? (
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-gray-200">
                          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <img
                            src={cat.picture}
                            alt={cat.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{cat.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600 max-w-xs truncate">{cat.description || "—"}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(cat.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(cat)}
                          className="px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id)}
                          className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryManagement;
