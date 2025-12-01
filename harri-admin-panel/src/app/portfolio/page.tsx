"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Wrapper from "@/layout/wrapper";
import ImageUploadField from "@/components/ImageUploadField";
import { toast } from "react-toastify";

interface PortfolioRec {
  id: number;
  title: string | null;
  section1: string | null;
  section2: string | null;
  section3: string | null;
  section4: string | null;
  section5: string | null;
  image1_url: string | null;
  image2_url: string | null;
  image3_url: string | null;
  image4_url: string | null;
  published_at: string | null;
  created_at?: string;
  updated_at?: string;
}

export default function PortfolioPage() {
  const [record, setRecord] = useState<PortfolioRec | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch<PortfolioRec[]>("/portfolio")
      .then((rows) => setRecord(rows[0] || null))
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const normalizeDateTime = (val: string | null) => {
    if(!val) return null;
    if(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(val)){
      return val.replace('T',' ') + ':00';
    }
    return val;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;
    setSaving(true);
    try {
      const { id, created_at, updated_at, ...payload } = record as any;
      if(payload.published_at){ payload.published_at = normalizeDateTime(payload.published_at); }
      await apiFetch(`/portfolio/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      load();
      toast.success('Portfolio updated');
    } catch (err:any) { setError(err.message); toast.error(err.message||'Update failed'); } finally { setSaving(false); }
  };

  const updateField = async (field: keyof PortfolioRec, value: any) => {
    if(!record) return;
    setRecord({ ...record, [field]: value });
    try {
      const payload: any = { [field]: value };
      if(field === 'published_at') { payload.published_at = normalizeDateTime(value); }
      await apiFetch(`/portfolio/${record.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      toast.success(`${field} saved`);
    } catch(e:any){ toast.error(e.message || 'Save failed'); }
  };

  return (
    <Wrapper>
      <div className="body-content px-8 py-8 bg-slate-100 min-h-screen">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Portfolio (Single Record)</h1>
          <p className="text-gray-500 text-sm">Edit the only row and save changes.</p>
        </div>
        {loading && <p className="text-sm">Loading...</p>}
        {error && <p className="text-sm text-red-600">Error: {error}</p>}
        {record && (
          <form onSubmit={handleSave} className="bg-white border rounded-md p-5 grid gap-5">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-600">Title</label>
                <input className="px-3 py-2 border rounded" value={record.title ?? ''} onChange={e=> updateField('title', e.target.value)} required />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1"><label className="text-xs text-gray-600">Section 1</label><textarea className="px-3 py-2 border rounded h-24" value={record.section1 ?? ''} onChange={e=> updateField('section1', e.target.value)} /></div>
              <div className="flex flex-col gap-1"><label className="text-xs text-gray-600">Section 2</label><textarea className="px-3 py-2 border rounded h-24" value={record.section2 ?? ''} onChange={e=> updateField('section2', e.target.value)} /></div>
              <div className="flex flex-col gap-1"><label className="text-xs text-gray-600">Section 3</label><textarea className="px-3 py-2 border rounded h-24" value={record.section3 ?? ''} onChange={e=> updateField('section3', e.target.value)} /></div>
              <div className="flex flex-col gap-1"><label className="text-xs text-gray-600">Section 4</label><textarea className="px-3 py-2 border rounded h-24" value={record.section4 ?? ''} onChange={e=> updateField('section4', e.target.value)} /></div>
              <div className="flex flex-col gap-1 md:col-span-2"><label className="text-xs text-gray-600">Section 5</label><textarea className="px-3 py-2 border rounded h-24" value={record.section5 ?? ''} onChange={e=> updateField('section5', e.target.value)} /></div>
            </div>

            <div className="grid md:grid-cols-4 gap-4">
              <ImageUploadField label="Image 1" value={record.image1_url} onChange={(url)=> updateField('image1_url', url)} />
              <ImageUploadField label="Image 2" value={record.image2_url} onChange={(url)=> updateField('image2_url', url)} />
              <ImageUploadField label="Image 3" value={record.image3_url} onChange={(url)=> updateField('image3_url', url)} />
              <ImageUploadField label="Image 4" value={record.image4_url} onChange={(url)=> updateField('image4_url', url)} />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-600">Published At</label>
                <input type="datetime-local" className="px-3 py-2 border rounded" value={record.published_at ? record.published_at.replace(' ','T').slice(0,16) : ''} onChange={e=> updateField('published_at', e.target.value)} />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500">
              <div>Updated: {record.updated_at ?? '-'} | Created: {record.created_at ?? '-'}</div>
              <div className="flex gap-2">
                <button type="button" onClick={load} className="px-4 py-2 border rounded">Reset</button>
                <button disabled={saving} type="submit" className="tp-btn px-4 py-2">{saving ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </div>
          </form>
        )}
        {!loading && !record && <p className="text-sm text-gray-500">No record found in Portfolio.</p>}
      </div>
    </Wrapper>
  );
}
