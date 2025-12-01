"use client";
import { useState } from "react";
import { apiFetch } from "@/lib/api";

interface Props {
  label: string;
  value: string | null | undefined;
  onChange: (url: string) => void;
}

export default function ImageUploadField({ label, value, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await apiFetch<{ url: string }>("/cloudinary/upload", {
        method: "POST",
        body: form
      });
      if (res.url) {
        onChange(res.url);
      } else {
        setError("No URL returned");
      }
    } catch (err: any) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-600">{label}</label>
      {value && (
        <div className="mb-2">
          <img src={value} alt={label} className="h-20 w-32 object-cover rounded border" />
        </div>
      )}
      <input type="file" accept="image/*" onChange={handleFile} className="file:mr-3 file:py-2 file:px-4 file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 text-xs" />
      {uploading && <p className="text-xs text-blue-600">Uploading...</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
