// app/components/Lightbox.tsx
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Item = { src: string; alt?: string };

export default function Lightbox({ items, index, onClose }: { items: Item[]; index: number; onClose: () => void }) {
  const [i, setI] = useState(index);
  const [zoom, setZoom] = useState(1);
  const ref = useRef<HTMLDivElement | null>(null);

  const clamp = (n: number) => (n + items.length) % items.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((p) => clamp(p + 1));
      if (e.key === "ArrowLeft") setI((p) => clamp(p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => setZoom(1), [i]);

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const next = Math.min(3, Math.max(1, zoom + (e.deltaY < 0 ? 0.1 : -0.1)));
    setZoom(next);
  };

  const el = (
    <div ref={ref} className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-sm text-white" onClick={onClose} onWheel={onWheel}>
      <div className="absolute top-4 right-4 flex gap-2">
        <button onClick={(e) => (e.stopPropagation(), onClose())} className="h-10 w-10 grid place-items-center rounded-md bg-white/10">✕</button>
      </div>
      <div className="h-full w-full grid place-items-center select-none" onClick={(e) => e.stopPropagation()}>
        <div className="relative w-[90vw] h-[80vh] overflow-hidden">
          <div className="absolute inset-0" style={{ transform: `scale(${zoom})` }}>
            <Image src={items[i].src} alt={items[i].alt ?? "Image"} fill className="object-contain" sizes="90vw" />
          </div>
        </div>
      </div>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
        <button className="px-3 py-1.5 bg-white/10 rounded" onClick={() => setI(clamp(i - 1))}>Prev</button>
        <span className="opacity-80">{i + 1} / {items.length}</span>
        <button className="px-3 py-1.5 bg-white/10 rounded" onClick={() => setI(clamp(i + 1))}>Next</button>
      </div>
    </div>
  );
  return createPortal(el, document.body);
}
