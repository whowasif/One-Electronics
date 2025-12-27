"use client";

import { useMemo } from "react";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";
import { useProducts } from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import CategoryCards from "../components/CategoryCards";
import ProductCarousel, { Product as ProductType } from "../components/ProductCarousel";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function ProductsPage() {
  // We no longer track selected category locally; navigation handled via CategoryCards routing.
  const { products: featuredProducts, loading: featuredLoading } = useProducts({ featured: true, limit: 6 });
  const { categories, loading: categoriesLoading } = useCategories();

  // Removed filteredProducts; navigation to category page handles category-specific listing.

  // Map featured products to ProductCarousel format
  const featuredProductsForCarousel: ProductType[] = useMemo(() => {
    return featuredProducts.map(product => ({
      title: product.title,
      sku: product.sku,
      id: product._id ?? product.id,
      img: product.image,
      gallery: product.gallery || [product.image],
    }));
  }, [featuredProducts]);

  return (
    <main className={`${jakarta.className} w-full min-w-0 text-[#191919] bg-white overflow-x-hidden`}>
      <SiteNav />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} font-bold tracking-tight text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-tight`}> 
              Our Products
            </h1>
            <p className="mt-4 sm:mt-6 text-lg sm:text-xl md:text-2xl leading-relaxed text-neutral-800 max-w-3xl">
              Discover our comprehensive range of premium electrical components and solutions.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Category Cards */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-10">
          <CategoryCards 
            categories={categories} 
            loading={categoriesLoading}
          />
        </div>
      </section>

      {/* Featured Products Only - full width background */}
      <section className="py-16 sm:py-20 md:py-28 bg-gradient-to-br from-[#ffde59] to-[#ffc700]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mt-12 sm:mt-16 md:mt-24 rounded-3xl py-12 sm:py-16 px-4 sm:px-6">
            <div className="text-center mb-8 sm:mb-10">
              <h3 className={`text-2xl sm:text-3xl md:text-5xl font-semibold ${fraunces.className}`}>Featured Products</h3>
              <p className="text-neutral-800 mt-2 text-sm sm:text-base">A fast glance at what we build.</p>
            </div>
            {featuredLoading ? (
              <div className="text-center py-10">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent" />
              </div>
            ) : (
              <ProductCarousel items={featuredProductsForCarousel} />
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
