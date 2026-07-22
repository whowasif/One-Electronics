"use client";

import React, { useEffect, useState, useMemo, use as usePromise } from 'react';
import Link from 'next/link';
import { Plus_Jakarta_Sans, Fraunces } from 'next/font/google';
import Image from 'next/image';
import { useDispatch } from 'react-redux';
import { add_cart_product } from '@/lib/redux/features/cartSlice';
import Reveal from '@/app/components/Reveal';
import SiteNav from '@/app/components/SiteNav';
import api from '@/lib/api';
import Toast from '@/app/components/Toast';
import Lightbox from '@/app/components/Lightbox';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400','500','600','700'], display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin'], weight: ['400','600','700'], display: 'swap' });

export default function CategoryClient({ params }: { params: Promise<{ id: string }> }) {
  // Support Next.js 15 params Promise API
  const resolved = usePromise(params);
  const categoryId = resolved.id;
  const dispatch = useDispatch();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [priceSort, setPriceSort] = useState<'none' | 'asc' | 'desc'>('none');
  const [toast, setToast] = useState<string | null>(null);
  const [quick, setQuick] = useState<{ i: number } | null>(null);
  const [lightbox, setLightbox] = useState<{ i: number } | null>(null);

  const handleAddToCart = (index: number) => {
    console.log('[CategoryPage] handleAddToCart called with index:', index);
    const product = products[index];
    console.log('[CategoryPage] Product at index:', product);

    if (!product) {
      console.error('[CategoryPage] No product found at index:', index);
      return;
    }

    const cartData = {
      id: product._id ?? product.id,
      title: product.title,
      price: product.originalPrice ?? product.price ?? 0,
      image: product.image,
      sku: product.sku,
      category: categoryName ?? undefined,
    };

    console.log('[CategoryPage] Dispatching add_cart_product with:', cartData);
    dispatch(add_cart_product(cartData));

    setToast(`Added "${product.title}" to cart`);
    console.log('[CategoryPage] Toast set, product added');
  };

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.getProducts({ limit: 100, category: categoryId } as any);
        // api.request returns { products, page, limit, total } as per backend
        const payload = (res && (res.data ?? res)) as any;
        if (payload && payload.products && Array.isArray(payload.products)) {
          if (!mounted) return;
          setProducts(payload.products || []);
        } else if (Array.isArray(payload)) {
          // some backend endpoints may return raw array
          setProducts(payload || []);
        } else {
          setProducts([]);
        }

        // Try to fetch category metadata from categories endpoint
        const catResp = await api.getCategories();
        if (catResp && catResp.data) {
          // Backend returns {categories: [...]} wrapped in response.data
          const categoriesArray = Array.isArray(catResp.data) ? catResp.data : (catResp.data.categories || []);
          const found = categoriesArray.find((c: any) => String(c.id) === String(categoryId));
          if (found) setCategoryName(found.name || null);
        }
      } catch (e) {
        console.error(e);
        setProducts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [categoryId]);

  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-5xl md:text-7xl font-bold tracking-tight`}>{categoryName ?? 'Category'}</h1>
            <p className="mt-6 text-xl md:text-2xl text-neutral-800 max-w-3xl">All products in this category.</p>
          </Reveal>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6">
          {/* Filter Bar */}
          <FilterBar
            products={products}
            priceSort={priceSort}
            onPriceSortChange={setPriceSort}
          />
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#ffde59] border-t-transparent"></div>
              <p className="mt-4 text-neutral-600">Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-neutral-600">No products found for this category.</p>
            </div>
          ) : (
            <ProductGrid
              products={products}
              priceSort={priceSort}
              onQuick={(i) => setQuick({ i })}
              onAdd={handleAddToCart}
              onPreview={(i) => setLightbox({ i })}
            />
          )}

          {toast && <Toast message={toast} onDone={() => setToast(null)} />}

          {quick && (
            <QuickView
              product={products[quick.i]}
              onClose={() => setQuick(null)}
              onAdd={() => { handleAddToCart(quick.i); setQuick(null); }}
              onLightbox={() => setLightbox({ i: quick.i })}
            />
          )}

          {lightbox && products[lightbox.i] && (
            <Lightbox
              items={((products[lightbox.i].relatedImages ?? [products[lightbox.i].image]) as string[]).map((src: string) => ({ src, alt: products[lightbox.i].title }))}
              index={0}
              onClose={() => setLightbox(null)}
            />
          )}
        </div>
      </section>
    </main>
  );
}

interface FilterBarProps {
  products: any[];
  priceSort: 'none' | 'asc' | 'desc';
  onPriceSortChange: (v: 'none' | 'asc' | 'desc') => void;
}

function FilterBar({ products, priceSort, onPriceSortChange }: FilterBarProps) {
  return (
    <div className="mb-10 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
      <div className="flex gap-4 flex-wrap">
        <div className="flex flex-col">
          <label className="text-xs font-medium uppercase tracking-wide mb-1">Price</label>
          <select
            value={priceSort}
            onChange={(e) => onPriceSortChange(e.target.value as 'none' | 'asc' | 'desc')}
            className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ffde59]"
          >
            <option value="none">Original order</option>
            <option value="asc">Low → High</option>
            <option value="desc">High → Low</option>
          </select>
        </div>
      </div>
      <div className="text-xs text-neutral-500">
        Showing {products.length} item{products.length === 1 ? '' : 's'}
      </div>
    </div>
  );
}

interface ProductGridProps {
  products: any[];
  priceSort: 'none' | 'asc' | 'desc';
  onQuick: (index: number) => void;
  onAdd: (index: number) => void;
  onPreview: (index: number) => void;
}

function ProductGrid({ products, priceSort, onQuick, onAdd, onPreview }: ProductGridProps) {
  const filtered = useMemo(() => {
    let list = products.slice();
    if (priceSort !== 'none') {
      list.sort((a,b) => {
        const pa = a.originalPrice ?? a.price ?? 0;
        const pb = b.originalPrice ?? b.price ?? 0;
        return priceSort === 'asc' ? pa - pb : pb - pa;
      });
    }
    return list;
  }, [products, priceSort]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {filtered.map((product: any, i: number) => (
        <Reveal key={product._id ?? i} delay={i * 0.05}>
          <div className="group bg-white hover:bg-[#ffde59] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-neutral-100">
            <Link href={`/products/${product._id ?? product.id ?? ''}/`} className="block">
              <div className="relative aspect-square bg-neutral-100 overflow-hidden group">
                {(() => {
                  // prefer structured imageUrl from backend; fall back to image_url or image
                  const rawImageUrl = product.imageUrl ?? product.image_url ?? null;
                  let image1: string | null = null;
                  let image2: string | null = null;

                  if (rawImageUrl && typeof rawImageUrl === 'object') {
                    image1 = rawImageUrl.image_1 || null;
                    image2 = rawImageUrl.image_2 || null;
                  } else if (typeof rawImageUrl === 'string') {
                    try {
                      const parsed = JSON.parse(rawImageUrl);
                      if (parsed && typeof parsed === 'object') {
                        image1 = parsed.image_1 || null;
                        image2 = parsed.image_2 || null;
                      } else {
                        image1 = rawImageUrl;
                      }
                    } catch {
                      image1 = rawImageUrl;
                    }
                  } else if (typeof product.image === 'string') {
                    image1 = product.image;
                  }

                  const primaryImg = image1 || product.image || null;
                  const secondaryImg = image2 || null;

                  if (!primaryImg) return null;

                  return (
                    <div className="relative h-full w-full">
                      <Image
                        src={primaryImg}
                        alt={product.title}
                        fill
                        className={`object-cover transition-opacity duration-300 ${secondaryImg ? 'group-hover:opacity-0' : ''}`}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                      {secondaryImg && (
                        <Image
                          src={secondaryImg}
                          alt={product.title}
                          fill
                          className="object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                      )}
                    </div>
                  );
                })()}
                {/* Buttons overlay - only visible on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-end justify-center pb-4 gap-2 opacity-0 group-hover:opacity-100">
                  <button
                    className="rounded-full bg-black text-white px-4 py-2 text-sm hover:opacity-90 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onAdd(i); }}
                  >Add to cart</button>
                  <button
                    className="rounded-full border-2 border-white bg-white/90 px-4 py-2 text-sm hover:bg-white transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onQuick(i); }}
                  >Quick view</button>
                </div>
              </div>
            </Link>
            <div className="p-5">
              <h3 className="font-semibold text-lg mb-1 line-clamp-2">{product.title}</h3>
              <p className="text-sm text-neutral-500 mb-3">{product.sku ?? product._id}</p>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xl font-bold text-[#191919]">৳{(product.originalPrice ?? product.price ?? 0).toFixed(2)}</span>
                </div>
                <button
                  className="text-xs underline text-neutral-700 hover:text-black"
                  onClick={() => onPreview(i)}
                >Preview</button>
              </div>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

// Quick View Modal reusing Lightbox
function QuickView({ product, onClose, onAdd, onLightbox }: { product: any; onClose: () => void; onAdd: () => void; onLightbox: () => void; }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm grid place-items-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-3xl rounded-2xl bg-white overflow-hidden grid md:grid-cols-2">
        <div className="relative bg-neutral-100">
          {(() => {
            const rawImageUrl = product.imageUrl ?? product.image_url ?? null;
            let image1: string | null = null;

            if (rawImageUrl && typeof rawImageUrl === 'object') {
              image1 = (rawImageUrl as any).image_1 || null;
            } else if (typeof rawImageUrl === 'string') {
              try {
                const parsed = JSON.parse(rawImageUrl);
                if (parsed && typeof parsed === 'object') {
                  image1 = (parsed as any).image_1 || null;
                } else {
                  image1 = rawImageUrl;
                }
              } catch {
                image1 = rawImageUrl;
              }
            } else if (typeof product.image === 'string') {
              image1 = product.image;
            }

            const primaryImg = image1 || product.image || null;

            if (!primaryImg) return null;

            return (
              <Image
                src={primaryImg}
                alt={product.title}
                fill
                className="object-contain"
                sizes="50vw"
              />
            );
          })()}
          {/* explicit "Open gallery" button removed per request; thumbnails or quick actions may still open the lightbox */}
        </div>
        <div className="p-6">
          <h3 className="text-2xl font-semibold">{product.title}</h3>
          {product.sku && <p className="text-sm text-neutral-600 mt-1">{product.sku}</p>}
          <p className="mt-3 text-neutral-700">{product.description ?? 'Engineered to inspire. Built with premium components and strict QC.'}</p>
          <div className="mt-6 flex gap-2">
            <button onClick={onAdd} className="rounded-md bg-black text-white px-4 py-2">Add to cart</button>
            <button onClick={onClose} className="rounded-md border border-black/10 px-4 py-2">Close</button>
            <button onClick={onLightbox} className="rounded-md border border-black/10 px-4 py-2">Gallery</button>
          </div>
        </div>
      </div>
    </div>
  );
}
