"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Wrapper from "@/layout/wrapper";
import ImageUploadField from "@/components/ImageUploadField";
import { toast } from "react-toastify";

interface HomepageImageRec {
  id: number;
  image_url: string;
  alt_text: string | null;
  title: string | null;
  subtitle: string | null;
  button_text: string | null;
  button_link: string | null;
  display_order: number;
  visible: boolean;
  created_at?: string;
  updated_at?: string;
}

export default function HomepageWallPage() {
  const [rows, setRows] = useState<HomepageImageRec[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    apiFetch<HomepageImageRec[]>("/homepage-images")
      .then(setRows)
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const patch = async (id: number, data: Partial<HomepageImageRec>) => {
    setSavingId(id);
    try {
      await apiFetch(`/homepage-images/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      toast.success('Saved');
      load();
    } catch (e:any){
      toast.error(e.message || 'Save failed');
    } finally {
      setSavingId(null);
    }
  };

  const updateLocal = (id:number, changes: Partial<HomepageImageRec>) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, ...changes } : r));
  };

  return (
    <Wrapper>
      <div className="body-content px-8 py-8 bg-slate-100 min-h-screen">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Homepage Wall Images</h1>
          <p className="text-gray-500 text-sm">Edit existing homepage banners. No add/delete.</p>
        </div>
        {loading && <p className="text-sm">Loading...</p>}
        {error && <p className="text-sm text-red-600">Error: {error}</p>}
        {!loading && !error && rows.length === 0 && <p className="text-sm text-gray-500">No records.</p>}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {rows.map(r => (
            <div key={r.id} className="bg-white border rounded-md p-4 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600">ID #{r.id}</span>
                <span className="text-[10px] text-gray-500">Order {r.display_order}</span>
              </div>
              <ImageUploadField label="Image" value={r.image_url} onChange={url => { updateLocal(r.id,{ image_url:url }); patch(r.id,{ image_url:url }); }} />
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-600">Title</label>
                <input className="px-3 py-2 border rounded" value={r.title ?? ''} onChange={e=> updateLocal(r.id,{ title:e.target.value })} onBlur={e=> patch(r.id,{ title:e.target.value })} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-600">Subtitle</label>
                <input className="px-3 py-2 border rounded" value={r.subtitle ?? ''} onChange={e=> updateLocal(r.id,{ subtitle:e.target.value })} onBlur={e=> patch(r.id,{ subtitle:e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-600">Button Text</label>
                  <input className="px-3 py-2 border rounded" value={r.button_text ?? ''} onChange={e=> updateLocal(r.id,{ button_text:e.target.value })} onBlur={e=> patch(r.id,{ button_text:e.target.value })} />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-600">Button Link</label>
                  <input className="px-3 py-2 border rounded" value={r.button_link ?? ''} onChange={e=> updateLocal(r.id,{ button_link:e.target.value })} onBlur={e=> patch(r.id,{ button_link:e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-600">Alt Text</label>
                  <input className="px-3 py-2 border rounded" value={r.alt_text ?? ''} onChange={e=> updateLocal(r.id,{ alt_text:e.target.value })} onBlur={e=> patch(r.id,{ alt_text:e.target.value })} />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-600">Visible</label>
                  <select className="px-3 py-2 border rounded" value={r.visible ? '1':'0'} onChange={e=> { const val = e.target.value==='1'; updateLocal(r.id,{ visible: val }); patch(r.id,{ visible: val }); }}>
                    <option value="1">Yes</option>
                    <option value="0">No</option>
                  </select>
                </div>
              </div>
              <div className="text-[11px] text-gray-500 flex justify-between">
                <span>Updated {r.updated_at?.substring(0,16) || '—'}</span>
                <span>Created {r.created_at?.substring(0,10) || '—'}</span>
              </div>
              {savingId === r.id && <p className="text-xs text-blue-600">Saving...</p>}
            </div>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}
