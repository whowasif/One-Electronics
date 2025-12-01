"use client";

import React from "react";
import { useRouter } from 'next/navigation';
import Image from "next/image";
import Reveal from "../components/Reveal";
import type { Category } from "../hooks/useCategories";

export interface CategoryCardsProps {
  categories: Category[];
  selected?: string;
  onSelect?: (key: string) => void;
  loading?: boolean;
}

export default function CategoryCards({ categories, selected, onSelect, loading }: CategoryCardsProps) {
  // Loading state: skeleton grid with pulsing placeholders
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5 lg:gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="w-full bg-neutral-100 rounded-2xl animate-pulse h-28"></div>
        ))}
      </div>
    );
  }

  const router = useRouter();

  return (
    // Responsive grid: 1 column mobile → 2 tablet → 3 desktop → 4 xl
    <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-8">
      {categories.map((category, idx) => {
        const key = category.name.toLowerCase().replace(/\s+/g, '-');
        const delay = Math.min(idx * 0.08, 0.5);

        return (
          <Reveal key={category.id} once={false} delay={delay} className="w-full">
            <button
              key={category.id}
            onClick={() => {
              router.push(`/products/category/${category.id}`);
              onSelect?.(key);
            }}
            aria-label={`View ${category.name} products`}
            className="group w-full rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-transform duration-300 transform hover:-translate-y-2 focus:outline-none"
          >
            <div className="flex">
              {/* Left square: image area - width is half, height is set by padding trick to stay square */}
              <div className="w-1/2 bg-white flex items-center justify-center p-0">
                <div className="w-full relative">
                  {/* square container via padding-top trick */}
                  <div className="w-full pt-[100%]" />
                  <div className="absolute inset-0">
                    {/* image covers the whole white square */}
                    <div className="w-full h-full relative">
                      <Image
                        src={category.picture}
                        alt={category.name}
                        fill
                        className="object-cover object-center w-full h-full"
                        sizes="(max-width: 640px) 160px, 320px"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right square: text panel - also square, turns yellow on hover */}
              <div className="w-1/2 bg-[#191919] text-white transition-colors duration-300 group-hover:bg-[#ffde59]">
                <div className="w-full relative">
                  <div className="w-full pt-[100%]" />
                  <div className="absolute inset-0 flex flex-col justify-center px-6 overflow-hidden">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold leading-tight tracking-tight group-hover:text-[#191919] whitespace-normal break-words flex-1">
                        {category.name}
                      </h3>
                    </div>

                    <p className="mt-3 text-sm sm:text-base md:text-lg text-neutral-300 group-hover:text-neutral-800 break-words leading-relaxed max-h-[9rem] overflow-hidden">
                      {category.description || 'Explore products in this category.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            </button>
          </Reveal>
        );
      })}
    </div>
  );
}
