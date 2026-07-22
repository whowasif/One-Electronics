// app/components/ProductCarousel.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useTransform } from "framer-motion";
import Toast from "./Toast";
import Lightbox from "./Lightbox";

export type Product = {
  id?: string | number;
  title: string;
  sku: string;
  // legacy single image
  img: string;
  // new structured images from API
  imageUrl?: { image_1?: string | null; image_2?: string | null } | null;
  gallery?: string[];
};

export default function ProductCarousel({ items }: { items: Product[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [quick, setQuick] = useState<{ i: number } | null>(null);
  const [lightbox, setLightbox] = useState<{ i: number } | null>(null);

  const updateButtons = () => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  };

  const scrollBy = (dx: number) => trackRef.current?.scrollBy({ left: dx, behavior: "smooth" });

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateButtons();
    const onScroll = () => updateButtons();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(updateButtons);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", onScroll); ro.disconnect(); };
  }, []);

  // drag-to-scroll
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let startX = 0; let startLeft = 0; let dragging = false;
    const down = (e: MouseEvent | TouchEvent) => {
      dragging = true;
      startX = ('touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX);
      startLeft = el.scrollLeft;
    };
    const move = (e: MouseEvent | TouchEvent) => {
      if (!dragging) return;
      const x = ('touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX);
      el.scrollLeft = startLeft - (x - startX);
    };
    const up = () => { dragging = false; };
    el.addEventListener("mousedown", down); el.addEventListener("touchstart", down);
    window.addEventListener("mousemove", move, { passive: true }); window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("mouseup", up); window.addEventListener("touchend", up);
    return () => {
      el.removeEventListener("mousedown", down); el.removeEventListener("touchstart", down);
      window.removeEventListener("mousemove", move); window.removeEventListener("touchmove", move);
      window.removeEventListener("mouseup", up); window.removeEventListener("touchend", up);
    };
  }, []);

  const addToCart = (p: Product) => setToast(`Added “${p.title}” to cart`);

  return (
    <div className="relative" aria-roledescription="carousel">
      <div ref={trackRef} className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-px-6 pb-4 pr-6 no-scrollbar">
        {items.map((p, i) => <ProductCard key={p.sku ?? p.id ?? i} p={p} onQuick={() => setQuick({ i })} onAdd={() => addToCart(p)} onPreview={() => setLightbox({ i })} />)}
      </div>

      <div className="mt-6 flex justify-center gap-2">
        <button onClick={() => scrollBy(-400)} className="h-10 w-10 rounded-full bg-black/70 text-white disabled:opacity-40 disabled:cursor-not-allowed" aria-label="Previous slides" disabled={atStart}>‹</button>
        <button onClick={() => scrollBy(400)} className="h-10 w-10 rounded-full bg-black/70 text-white disabled:opacity-40 disabled:cursor-not-allowed" aria-label="Next slides" disabled={atEnd}>›</button>
      </div>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}

      {/* Quick View modal */}
      {quick && (
        <QuickView
          product={items[quick.i]}
          onClose={() => setQuick(null)}
          onAdd={() => { addToCart(items[quick.i]); setQuick(null); }}
          onLightbox={() => setLightbox({ i: quick.i })}
        />
      )}

      {/* Lightbox */}
      {lightbox && (() => {
        const p = items[lightbox.i];
        const primaryRaw = p.imageUrl?.image_1 ?? p.img ?? null;
        const secondaryRaw = p.imageUrl?.image_2 ?? null;
        const primaryImg = primaryRaw && primaryRaw !== "" ? primaryRaw : null;
        const secondaryImg = secondaryRaw && secondaryRaw !== "" ? secondaryRaw : null;
        const baseImages = primaryImg ? (secondaryImg ? [primaryImg, secondaryImg] : [primaryImg]) : [];
        const all = [...baseImages, ...(p.gallery ?? []).filter(Boolean)];
        const unique = Array.from(new Set(all)).filter(Boolean) as string[];
        if (!unique.length) return null;

        return (
          <Lightbox
            items={unique.map((src) => ({ src, alt: p.title }))}
            index={0}
            onClose={() => setLightbox(null)}
          />
        );
      })()}
    </div>
  );
}

// === Product Card with tilt & magnetic CTA ===
function ProductCard({ p, onQuick, onAdd, onPreview }: { p: Product; onQuick: () => void; onAdd: () => void; onPreview: () => void }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-40, 40], [8, -8]);
  const rotateY = useTransform(x, [-40, 40], [-8, 8]);

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2);
    const dy = e.clientY - (b.top + b.height / 2);
    x.set(dx); y.set(dy);
  }, [x, y]);

  const reset = () => { x.set(0); y.set(0); };

  const primaryRaw = p.imageUrl?.image_1 ?? p.img ?? null;
  const secondaryRaw = p.imageUrl?.image_2 ?? null;
  const primaryImg = primaryRaw && primaryRaw !== "" ? primaryRaw : null;
  const secondaryImg = secondaryRaw && secondaryRaw !== "" ? secondaryRaw : null;

  return (
    <div className="snap-center shrink-0 w-[80%] sm:w-[60%] md:w-[40%] lg:w-[32%]">
      <motion.article
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={onMove}
        onMouseLeave={reset}
        className="rounded-2xl bg-neutral-900 text-white p-6 shadow-lg h-full"
      >
        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-neutral-800 group">
          {p.id && primaryImg ? (
            <Link href={`/products/${p.id}/`} className="block h-full">
              <div className="relative h-full w-full">
                <Image
                  src={primaryImg}
                  alt={p.title}
                  fill
                  className={`object-contain transition-opacity duration-300 ${secondaryImg ? "group-hover:opacity-0" : ""}`}
                  sizes="(max-width: 1024px) 80vw, 32vw"
                />
                {secondaryImg && (
                  <Image
                    src={secondaryImg}
                    alt={p.title}
                    fill
                    className="object-contain opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    sizes="(max-width: 1024px) 80vw, 32vw"
                  />
                )}
              </div>
            </Link>
          ) : primaryImg ? (
            <div className="relative h-full w-full">
              <Image
                src={primaryImg}
                alt={p.title}
                fill
                className={`object-contain transition-opacity duration-300 ${secondaryImg ? "group-hover:opacity-0" : ""}`}
                sizes="(max-width: 1024px) 80vw, 32vw"
              />
              {secondaryImg && (
                <Image
                  src={secondaryImg}
                  alt={p.title}
                  fill
                  className="object-contain opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  sizes="(max-width: 1024px) 80vw, 32vw"
                />
              )}
            </div>
          ) : null}
          <button
            onClick={onPreview}
            className="absolute bottom-3 right-3 rounded-full bg-white/15 px-3 py-1.5 text-xs backdrop-blur hover:bg-white/25"
            aria-label="Preview image"
          >
            Preview
          </button>
        </div>
        <div className="mt-4">
          {p.id ? (
            <Link href={`/products/${p.id}`} className="block">
              <h4 className="text-xl font-semibold">{p.title}</h4>
              <p className="text-sm text-neutral-300">{p.sku}</p>
            </Link>
          ) : (
            <>
              <h4 className="text-xl font-semibold">{p.title}</h4>
              <p className="text-sm text-neutral-300">{p.sku}</p>
            </>
          )}
        </div>
        <div className="mt-4 flex gap-2">
          <button onClick={onAdd} className="rounded-full bg-white text-black px-3 py-1.5 text-sm hover:shadow">Add to cart</button>
          <button onClick={onQuick} className="rounded-full border border-white/40 px-3 py-1.5 text-sm hover:bg-white/10">Quick view</button>
        </div>
      </motion.article>
    </div>
  );
}

// === Quick View Modal ===
function QuickView({ product, onClose, onAdd, onLightbox }: { product: Product; onClose: () => void; onAdd: () => void; onLightbox: () => void; }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const raw = product.imageUrl?.image_1 ?? product.img ?? null;
  const primaryImg = raw && raw !== "" ? raw : null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm grid place-items-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-3xl rounded-2xl bg-white overflow-hidden grid md:grid-cols-2">
        <div className="relative bg-neutral-100">
          {primaryImg && (
            <Image src={primaryImg} alt={product.title} fill className="object-contain" sizes="50vw" />
          )}
        </div>
        <div className="p-6">
          <h3 className="text-2xl font-semibold">{product.title}</h3>
          <p className="text-sm text-neutral-600 mt-1">{product.sku}</p>
          <p className="mt-3 text-neutral-700">Engineered to inspire. Built with premium components and strict QC.</p>
          <div className="mt-6 flex gap-2">
            <button onClick={onAdd} className="rounded-md bg-black text-white px-4 py-2">Add to cart</button>
            <button onClick={onClose} className="rounded-md border border-black/10 px-4 py-2">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}
