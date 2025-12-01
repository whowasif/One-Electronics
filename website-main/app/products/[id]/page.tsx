"use client";
import React, { useEffect, useState, use as usePromise } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { add_cart_product } from '@/lib/redux/features/cartSlice';
import Toast from '@/app/components/Toast';
import Lightbox from '@/app/components/Lightbox';
import Reveal from '@/app/components/Reveal';
import SiteNav from '@/app/components/SiteNav';
import { Plus_Jakarta_Sans, Fraunces } from 'next/font/google';
import api from '@/lib/api';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400','500','600','700'], display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin'], weight: ['400','600','700'], display: 'swap' });

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);
  const dispatch = useDispatch();
  const [product, setProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);

  const handleAddToCart = () => {
    if (!product) {
      console.error('[ProductDetail] No product data available');
      return;
    }

    const cartData = {
      id: product._id ?? product.id,
      title: product.title,
      price: product.originalPrice ?? product.price ?? 0,
      image: product.image,
      sku: product.sku,
      category: product.category?.name ?? undefined,
    };

    console.log('[ProductDetail] Adding to cart:', cartData);
    dispatch(add_cart_product(cartData));
    setToast(`Added "${product.title}" to cart`);
  };

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api.getProduct(id).then(res => {
      if (!mounted) return;
      const p = (res.data as any) || null;
      setProduct(p);
      setLoading(false);
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="animate-pulse h-8 w-40 bg-neutral-200 rounded" />
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-neutral-200 rounded-xl" />
          <div className="space-y-4">
            <div className="h-6 bg-neutral-200 rounded w-3/4" />
            <div className="h-6 bg-neutral-200 rounded w-1/2" />
            <div className="h-24 bg-neutral-200 rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-2xl font-semibold">Product not found</h1>
        <p className="mt-2 text-neutral-600">We couldn’t find this product. It may have been moved or removed.</p>
        <div className="mt-6">
          <Link href="/products" className="inline-block rounded-md bg-black text-white px-4 py-2">Back to products</Link>
        </div>
      </main>
    );
  }

  const images: string[] = (product.relatedImages && Array.isArray(product.relatedImages) && product.relatedImages.length > 0)
    ? product.relatedImages
    : [product.image].filter(Boolean);
  const price = (product.originalPrice ?? product.price ?? 0) as number;

  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-5xl md:text-7xl font-bold tracking-tight`}>{product.title}</h1>
            <p className="mt-6 text-xl md:text-2xl text-neutral-800 max-w-3xl">Premium quality product crafted with precision.</p>
          </Reveal>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div 
            className="relative aspect-square bg-neutral-100 rounded-2xl overflow-hidden cursor-crosshair"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomPos({ x, y });
            }}
            onMouseLeave={() => setZoomPos(null)}
          >
            <Image 
              src={images[0]} 
              alt={product.title} 
              fill 
              className="object-contain transition-transform duration-200" 
              style={zoomPos ? { transform: `scale(2)`, transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` } : undefined}
              sizes="(max-width: 768px) 100vw, 50vw" 
            />
            {/* explicit "Open gallery" button removed per request; thumbnails still open the lightbox */}
          </div>
          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {images.slice(0,5).map((src, i) => (
                <button key={i} onClick={() => setLightboxOpen(true)} className="relative aspect-square bg-neutral-100 rounded-lg overflow-hidden">
                  <Image src={src} alt={`${product.title} ${i+1}`} fill className="object-cover" sizes="20vw" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Reveal>
            <h1 className="text-3xl font-semibold">{product.title}</h1>
          </Reveal>
          {product.sku && <p className="mt-1 text-neutral-600">SKU: {product.sku}</p>}
          {product.brand && <p className="mt-1 text-neutral-600">Brand: {product.brand}</p>}

          <div className="mt-4">
            <span className="text-2xl font-bold">৳{price.toFixed(2)}</span>
          </div>

          <p className="mt-6 text-neutral-800 leading-relaxed">
            {product.description ?? 'Crafted with premium materials and designed for everyday performance.'}
          </p>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handleAddToCart}
              className="rounded-md bg-black text-white px-5 py-2.5"
            >Add to cart</button>
            <Link href="/products" className="rounded-md border border-black/10 px-4 py-2">
              View more in category
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-neutral-50 p-4 border border-neutral-100">
              <h3 className="font-medium">Highlights</h3>
              <ul className="mt-2 text-sm text-neutral-700 list-disc list-inside space-y-1">
                <li>Premium build quality</li>
                <li>Reliable performance</li>
                <li>Backed by warranty</li>
              </ul>
            </div>
            <div className="rounded-xl bg-neutral-50 p-4 border border-neutral-100">
              <h3 className="font-medium">Specifications</h3>
              <ul className="mt-2 text-sm text-neutral-700 list-disc list-inside space-y-1">
                <li>Model: {product.sku ?? 'N/A'}</li>
                <li>Brand: {product.brand ?? 'N/A'}</li>
                <li>Category: {product.category?.name ?? 'N/A'}</li>
              </ul>
            </div>
          </div>
        </div>
          </div>

          {lightboxOpen && (
        <Lightbox
          items={images.map(src => ({ src, alt: product.title }))}
          index={0}
          onClose={() => setLightboxOpen(false)}
        />
          )
          }

          {toast && <Toast message={toast} onDone={() => setToast(null)} />}
        </div>
      </section>
    </main>
  );
}