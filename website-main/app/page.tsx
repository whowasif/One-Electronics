// app/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";

import SiteNav from "./components/SiteNav";
import ProductCarousel, { Product as ProductType } from "./components/ProductCarousel";

import MetallicPaint from "./components/effects/MetallicPaint";
import MagnetLines from "./components/effects/MagnetLines";
import Ribbons from "./components/effects/Ribbons";
import CircularGallery from "./components/CircularGallery";
import ChromaGrid from "./components/ChromaGrid";
import Ballpit from "./components/Ballpit";
import Reveal from "./components/Reveal";
import OurStorySection from "./components/OurStorySection";
import { useProducts } from "./hooks/useProducts";
import api from "../lib/api";
import { featuredMedia } from "../lib/media";


const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

const HERO_SLIDES = [
  { img: "/hero-1.jpg", line1: "Powering dreams", line2: "with precision electronics." },
  { img: "/hero-2.jpg", line1: "Designed to endure", line2: "engineered to inspire." },
  { img: "/hero-3.jpg", line1: "Innovation you can", line2: "feel in every circuit." },
];

const PRODUCTS: ProductType[] = [
  { title: "Product 1", sku: "SKU-1001", img: "/product-1.jpg", gallery: ["/product-1.jpg", "/product-1b.jpg"] },
  { title: "Product 2", sku: "SKU-1002", img: "/product-2.jpg", gallery: ["/product-2.jpg", "/product-2b.jpg"] },
  { title: "Product 3", sku: "SKU-1003", img: "/product-3.jpg" },
  { title: "Product 4", sku: "SKU-1004", img: "/product-4.jpg" },
  { title: "Product 5", sku: "SKU-1005", img: "/product-5.jpg" },
  { title: "Product 6", sku: "SKU-1006", img: "/product-6.jpg" },
];

// Featured media state for "In the News"
type NewsCard = { title: string; img: string; href: string };

function SectionHeader({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">{eyebrow}</p> : null}
      <h2 className={`mt-1 text-2xl sm:text-3xl md:text-5xl font-semibold tracking-tight ${fraunces.className}`}>{title}</h2>
      {lead ? <p className="mt-3 text-neutral-700 text-sm sm:text-base">{lead}</p> : null}
    </div>
  );
}

export default function Home() {
  const [idx, setIdx] = useState(0);
  const [news, setNews] = useState<NewsCard[]>([]);
  const prefersReduced = useMemo(() => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false), []);
  
  // Fetch featured products from database (we request 8 so we can use some for the gallery)
  const { products: dbProducts, loading: productsLoading } = useProducts({ 
    featured: true, 
    limit: 8,
  });

  // Map database products to ProductType format
  const PRODUCTS: ProductType[] = useMemo(() => {
    if (dbProducts && dbProducts.length > 0) {
      return dbProducts.map(product => ({
        id: product._id ?? product.id,
        title: product.title,
        sku: product.sku,
        img: product.image,
        gallery: product.gallery || [product.image],
      }));
    }
    // Fallback to static products if database is empty
    return [
      { title: "Product 1", sku: "SKU-1001", img: "/product-1.jpg", gallery: ["/product-1.jpg", "/product-1b.jpg"] },
      { title: "Product 2", sku: "SKU-1002", img: "/product-2.jpg", gallery: ["/product-2.jpg", "/product-2b.jpg"] },
      { title: "Product 3", sku: "SKU-1003", img: "/product-3.jpg" },
      { title: "Product 4", sku: "SKU-1004", img: "/product-4.jpg" },
      { title: "Product 5", sku: "SKU-1005", img: "/product-5.jpg" },
      { title: "Product 6", sku: "SKU-1006", img: "/product-6.jpg" },
    ];
  }, [dbProducts]);

  useEffect(() => {
    if (prefersReduced) return;
    const i = setInterval(() => setIdx((p) => (p + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(i);
  }, [prefersReduced]);

  // Load featured media for "In the News"
  useEffect(() => {
    (async () => {
      const res = await api.getFeaturedMedia();
      const raw = res?.data as any;
      const list: Array<{ slug: string; title: string; image: string }> = Array.isArray(raw)
        ? raw
        : (Array.isArray(raw?.data) ? raw.data : []);
      const source = list.length ? list : featuredMedia;
      const mapped = source.map((m: any) => {
        // Some backends return a `slug`, others return a numeric `id` — prefer slug, fallback to id
        const identifier = m.slug ?? m.id ?? m.slug?.toString();
        return { title: m.title, img: m.image, href: `/media/${identifier}` };
      });
      setNews(mapped);
    })();
  }, []);

  return (
    <main className={`${jakarta.className} w-full min-w-0 text-[#191919] bg-white overflow-x-hidden`}>
      {/* ================= HERO ================= */}
      <section id="top" className="relative overflow-hidden w-full min-h-screen flex items-stretch">
        <div className="absolute inset-0">
          {HERO_SLIDES.map((s, i) => (
            <div key={i} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: i === idx ? 1 : 0 }}>
              <Image src={s.img} alt="" fill priority={i === 0} className="object-cover" sizes="100vw" />
            </div>
          ))}
          <div className="absolute inset-0 bg-[#ffde59]/80 mix-blend-multiply" />
        </div>

        <MetallicPaint />
        <MagnetLines />
        <SiteNav />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24 md:py-28 flex flex-col justify-center min-h-screen">
          <h1 className={`${fraunces.className} leading-[0.9] text-[11vw] sm:text-[10vw] md:text-[9rem] tracking-tight drop-shadow-sm break-words`}>
            <span className="block">{HERO_SLIDES[idx].line1}</span>
            <span className="block italic">{HERO_SLIDES[idx].line2}</span>
          </h1>
          <div className="mt-6 flex items-center gap-2">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2.5 w-2.5 rounded-full border border-[#191919] transition ${i === idx ? "bg-[#191919] scale-110" : "bg-white/70 hover:bg-white"}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* thin gradient divider */}
      <Ribbons />
      <OurStorySection />


      {/* ================= PRODUCTS ================= */}
      <section id="products" className="bg-[#ffde59]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 md:py-28">
          <div className="text-center">
            <h3 className={`text-2xl sm:text-3xl md:text-5xl font-semibold ${fraunces.className}`}>Featured Products</h3>
            <p className="text-neutral-800 mt-2 text-sm sm:text-base">A fast glance at what we build.</p>
          </div>
          <div className="mt-8 sm:mt-12">
            <ProductCarousel items={PRODUCTS} />
          </div>
        </div>
      </section>

      {/* ================= GALLERY ================= */}
      <section id="gallery" className="bg-white">
        <div className="relative">
          <ChromaGrid />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 md:py-28">
            <SectionHeader title="Gallery" lead="Real-world implementations from our clients." />
            <div className="mt-8 sm:mt-12">
                <CircularGallery
                  images={
                    (dbProducts && dbProducts.length > 0
                      ? dbProducts.map((p: any) => (Array.isArray(p.gallery) && p.gallery.length ? p.gallery[0] : p.image)).filter(Boolean).slice(0, 8)
                      : Array.from({ length: 8 }).map((_, i) => `/gallery-${i + 1}.jpg`)
                    ) as string[]
                  }
                  size="clamp(640px, 70vw, 1100px)"
                  imgSize="clamp(120px, 14vw, 200px)"
                />
            </div>
          </div>
        </div>
      </section>

      {/* ================= NEWS ================= */}
      <section id="news" className="bg-[#ffde59]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 md:py-28">
          <SectionHeader title="In the News" />
          <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {(news.length ? news : []).map((n, i) => (
              <Reveal key={i} delay={i * 0.08} className="p-5 rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                <Link href={n.href} className="block" aria-label={`Read article: ${n.title}`}>
                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-neutral-200">
                    <Image src={n.img} alt={n.title} fill unoptimized className="object-cover transition-transform duration-300 hover:scale-[1.03]" sizes="(max-width: 768px) 100vw, 33vw" />
                  </div>
                  <h4 className="mt-3 font-semibold">{n.title}</h4>
                  <span className="mt-2 inline-block text-sm underline underline-offset-4">Read article →</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Footer now provided globally via RootLayout */}
    </main>
  );
}
