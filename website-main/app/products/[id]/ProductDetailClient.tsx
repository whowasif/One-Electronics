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
import { trackAnalyticsEvent } from '@/lib/analytics';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400','500','600','700'], display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin'], weight: ['400','600','700'], display: 'swap' });

type ProductDetail = {
  _id?: string;
  id?: string;
  title: string;
  sku?: string;
  brand?: string;
  category?: { name?: string };
  originalPrice?: number;
  price?: number;
  image?: string;
  imageUrl?: unknown;
  image_url?: unknown;
  relatedImages?: unknown;
  gallery?: unknown;
  video_url?: string;
  description?: string;
  product_type?: string;
  model?: string;
  wattage?: string;
  battery_capacity?: string;
  switch_type?: string;
  socket_type?: string;
  features?: unknown;
  specs?: Record<string, unknown>;
};

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((x) => typeof x === 'string');

export default function ProductDetailClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);
  const dispatch = useDispatch();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);

  const handleAddToCart = () => {
    if (!product) {
      console.error('[ProductDetail] No product data available');
      return;
    }

    const rawId = product._id ?? product.id;
    const numericId = typeof rawId === 'number' ? rawId : parseInt(String(rawId ?? ''), 10);
    const safeId = Number.isFinite(numericId) ? numericId : 0;

    const cartData = {
      id: safeId,
      title: product.title,
      price: product.originalPrice ?? product.price ?? 0,
      image: (typeof product.image === 'string' && product.image.trim().length > 0) ? product.image : '',
      sku: product.sku,
      category: product.category?.name ?? undefined,
    };

    console.log('[ProductDetail] Adding to cart:', cartData);
    dispatch(add_cart_product(cartData));
    setToast(`Added "${product.title}" to cart`);

    trackAnalyticsEvent('add_to_cart', {
      product_id: rawId ?? null,
      product_title: product.title,
      product_sku: product.sku ?? null,
      price: cartData.price,
    });
  };

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api.getProduct(id).then(res => {
      if (!mounted) return;
      const p = (res.data as unknown) || null;
      setProduct(p as ProductDetail);
      setLoading(false);
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  useEffect(() => {
    if (!product) return;
    const rawId = product._id ?? product.id ?? null;
    const price = Number(product.originalPrice ?? product.price ?? 0) || 0;

    trackAnalyticsEvent('view_item', {
      product_id: rawId,
      product_title: product.title,
      product_sku: product.sku ?? null,
      price,
    });
  }, [product]);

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

  const images: string[] = (() => {
    // Prefer structured imageUrl from backend; fall back to image_url or image
    const rawImageUrl = product.imageUrl ?? product.image_url ?? null;
    let image1: string | null = null;
    let image2: string | null = null;

    if (
      rawImageUrl &&
      typeof rawImageUrl === 'object' &&
      ('image_1' in rawImageUrl || 'image_2' in rawImageUrl)
    ) {
      const rec = rawImageUrl as Record<string, unknown>;
      image1 = typeof rec.image_1 === 'string' ? rec.image_1 : null;
      image2 = typeof rec.image_2 === 'string' ? rec.image_2 : null;
    } else if (typeof rawImageUrl === 'string') {
      try {
        const parsed = JSON.parse(rawImageUrl);
        if (parsed && typeof parsed === 'object') {
          const rec = parsed as Record<string, unknown>;
          image1 = typeof rec.image_1 === 'string' ? rec.image_1 : null;
          image2 = typeof rec.image_2 === 'string' ? rec.image_2 : null;
        } else {
          image1 = rawImageUrl;
        }
      } catch {
        image1 = rawImageUrl;
      }
    } else if (typeof product.image === 'string') {
      image1 = product.image;
    }

    const primaryImages = [image1 || product.image || null, image2 || null].filter(Boolean) as string[];

    const rawGallery = product.relatedImages ?? product.gallery;
    let galleryArr: string[] = [];
    if (isStringArray(rawGallery)) {
      galleryArr = rawGallery;
    } else if (typeof rawGallery === 'string') {
      const s = rawGallery.trim();
      if (s.startsWith('[')) {
        try {
          const parsed = JSON.parse(s);
          if (isStringArray(parsed)) galleryArr = parsed;
        } catch {
          // ignore JSON parse errors, fallback below
        }
      }
      if (galleryArr.length === 0) {
        galleryArr = s.split(',').map(x => x.trim()).filter(Boolean);
      }
    }

    const galleryImages = galleryArr
      .filter((x) => x.trim().length > 0)
      .slice(0, 10)
      .filter((src: string) => !primaryImages.includes(src));

    const merged = [...primaryImages, ...galleryImages];
    return merged.length > 0 ? merged : [];
  })();

  const price = (product.originalPrice ?? product.price ?? 0) as number;
  const primaryImage = images[0] ?? null;

  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />

      {/* Hero Section with Yellow Header */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} font-bold tracking-tight text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-tight`}>
              {product.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm sm:text-base text-neutral-800">
              {product.sku && <span>SKU: {product.sku}</span>}
              {product.brand && <span>Brand: {product.brand}</span>}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Media column */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
              <div
                className={`relative aspect-square bg-neutral-100 ${primaryImage ? 'cursor-crosshair' : ''}`}
                onMouseMove={(e) => {
                  if (!primaryImage) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setZoomPos({ x, y });
                }}
                onMouseLeave={() => setZoomPos(null)}
              >
                {primaryImage ? (
                  <Image
                    src={primaryImage}
                    alt={product.title}
                    fill
                    className="object-contain transition-transform duration-200"
                    style={zoomPos ? { transform: `scale(2)`, transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` } : undefined}
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-sm text-neutral-500">No image available</div>
                )}
              </div>

              {images.length > 1 && (
                <div className="p-4">
                  <div className="grid grid-cols-6 gap-3">
                    {images.slice(0, 6).map((src, i) => (
                      <button
                        key={`${src}-${i}`}
                        onClick={() => {
                          setLightboxIndex(i);
                          setLightboxOpen(true);
                        }}
                        className="relative aspect-square bg-neutral-100 rounded-lg overflow-hidden border border-neutral-200"
                        aria-label={`Open photo ${i + 1}`}
                      >
                        <Image src={src} alt={`${product.title} ${i + 1}`} fill className="object-cover" sizes="16vw" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {product.video_url && (
              <div className="mt-8">
                <h2 className={`${fraunces.className} text-2xl font-semibold`}>Product Video</h2>
                <div className="mt-4 border border-neutral-200 rounded-2xl overflow-hidden bg-black">
                  <video className="w-full h-auto" controls preload="metadata" src={product.video_url} />
                </div>
              </div>
            )}
          </div>

          {/* Info column */}
          <div className="lg:col-span-5">
            <div className="border border-neutral-200 rounded-2xl p-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="text-sm text-neutral-600">Price</div>
                  <div className="mt-1 text-3xl font-bold">৳{price.toFixed(2)}</div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button onClick={handleAddToCart} className="rounded-md bg-black text-white px-5 py-3 font-medium">
                  Add to cart
                </button>
                <Link href="/products" className="rounded-md border border-black/10 px-5 py-3 text-center font-medium">
                  View more in category
                </Link>
              </div>

              <div className="mt-6 border-t border-neutral-200 pt-6">
                <h2 className={`${fraunces.className} text-2xl font-semibold`}>Description</h2>
                <p className="mt-3 text-neutral-800 leading-relaxed">
                  {product.description ?? 'Crafted with premium materials and designed for everyday performance.'}
                </p>
              </div>
            </div>

            {/* Specifications */}
            {(() => {
              const specs: { label: string; value: string }[] = [];

              if (product.product_type) specs.push({ label: 'Product Type', value: product.product_type });
              if (product.model) specs.push({ label: 'Model', value: product.model });
              if (product.brand) specs.push({ label: 'Brand', value: product.brand });
              if (product.wattage) specs.push({ label: 'Wattage', value: product.wattage });
              if (product.battery_capacity) specs.push({ label: 'Battery Capacity', value: product.battery_capacity });
              if (product.switch_type) specs.push({ label: 'Switch Type', value: product.switch_type });
              if (product.socket_type) specs.push({ label: 'Socket Type', value: product.socket_type });

              if (product.features && Array.isArray(product.features) && product.features.length > 0) {
                specs.push({ label: 'Features', value: (product.features as any[]).join(', ') });
              }

              if (product.specs && typeof product.specs === 'object') {
                const excludeKeys = [
                  'sku', 'parent', 'children', 'tags', 'discount', 'relatedImages',
                  'unit', 'colors', 'status', 'type', 'orderQuantity', 'brand_id',
                  'category_name', 'wattage', 'battery_capacity', 'switch_type',
                  'socket_type', 'features', 'coupon_id', 'specs_raw',
                  'video_url', 'video_public_id', 'videoUrl', 'videoPublicId'
                ];

                Object.entries(product.specs).forEach(([key, value]) => {
                  if (!excludeKeys.includes(key) && value && typeof value !== 'object') {
                    const label = key
                      .replace(/_/g, ' ')
                      .replace(/([A-Z])/g, ' $1')
                      .replace(/^./, str => str.toUpperCase())
                      .trim();
                    specs.push({ label, value: String(value) });
                  }
                });
              }

              if (specs.length === 0) return null;

              return (
                <div className="mt-8 border border-neutral-200 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-neutral-200 bg-neutral-50">
                    <h2 className={`${fraunces.className} text-2xl font-semibold`}>Specifications</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <tbody>
                        {specs.map((spec, index) => (
                          <tr key={index} className={index < specs.length - 1 ? 'border-b border-neutral-200' : ''}>
                            <td className="py-3 px-6 bg-neutral-50 font-medium text-sm whitespace-nowrap">{spec.label}</td>
                            <td className="py-3 px-6 text-sm">{spec.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {lightboxOpen && (
          <Lightbox
            items={images.map((src: string) => ({ src, alt: product.title }))}
            index={lightboxIndex}
            onClose={() => setLightboxOpen(false)}
          />
        )}

        {toast && <Toast message={toast} onDone={() => setToast(null)} />}
      </section>
    </main>
  );
}
