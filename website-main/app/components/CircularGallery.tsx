// app/components/CircularGallery.tsx
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Circular gallery: click a tile to preview in center.
 * The ring keeps rotating in the background while preview is open.
 */
export default function CircularGallery({
  images,
  size = "clamp(640px, 70vw, 1100px)",
  imgSize = "clamp(120px, 14vw, 200px)",
}: {
  images: string[];
  size?: string;
  imgSize?: string;
}) {
  const [spin, setSpin] = useState(true);
  const [preview, setPreview] = useState<string | null>(null);

  // close on ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="grid place-items-center py-16 sm:py-20">
      <div className="relative" style={{ width: size, height: size }}>
        {/* rotating ring (keeps spinning even during preview) */}
        <div
          className={`absolute inset-0 ${spin ? "animate-[spin_36s_linear_infinite]" : ""} ${
            preview ? "pointer-events-none" : ""
          }`}
        >
          {images.map((src, i) => {
            const angle = (i / images.length) * Math.PI * 2;
            const radius = `calc(50% - (${imgSize}) * 0.8)`;
            const x = `calc(50% + ${Math.cos(angle)} * ${radius})`;
            const y = `calc(50% + ${Math.sin(angle)} * ${radius})`;
            return (
              <button
                key={i}
                className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                style={{ left: x, top: y }}
                onClick={() => setPreview(src)}
                aria-label={`Open preview ${i + 1}`}
              >
                <div
                  className="relative rounded-xl overflow-hidden ring-1 ring-black/10 bg-neutral-200 shadow-sm transition-transform duration-200 hover:scale-[1.04] active:scale-[0.98]"
                  style={{ width: imgSize, height: imgSize }}
                >
                  <Image src={src} alt={`Gallery ${i + 1}`} fill className="object-cover" sizes="20vmin" />
                </div>
              </button>
            );
          })}
        </div>

        {/* center control (hide while preview is open) */}
        {!preview && (
          <button
            onClick={() => setSpin((s) => !s)}
            className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black text-white px-4 py-1.5 text-sm shadow"
          >
            {spin ? "Pause" : "Rotate"}
          </button>
        )}

        {/* preview overlay (ring keeps spinning behind) */}
        {preview && (
          <>
            {/* scrim (rounded to match circle bounds visually) */}
            <button
              aria-label="Close preview"
              className="absolute inset-0 z-20 bg-black/30 backdrop-blur-sm rounded-full"
              onClick={() => setPreview(null)}
            />
            <div
              className="absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
              style={{ width: `calc(${imgSize} * 2.2)`, height: `calc(${imgSize} * 2.2)` }}
            >
              <div className="relative h-full w-full rounded-2xl overflow-hidden ring-1 ring-black/10 shadow-2xl">
                <Image src={preview} alt="Preview" fill className="object-cover" sizes="60vmin" />
                <button
                  onClick={() => setPreview(null)}
                  className="absolute right-3 top-3 h-8 w-8 grid place-items-center rounded-full bg-black/70 text-white"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
