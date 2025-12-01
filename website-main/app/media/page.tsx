"use client";

import React, { useEffect, useState } from "react";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";
import api from "@/lib/api";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

interface MediaPost {
  id: number;
  media_type: string;
  date: string;
  title: string;
  short_details: string;
  full_news: string;
  featured: boolean;
  image: string | null;
}

export default function MediaPage() {
  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [mediaTypes, setMediaTypes] = useState<string[]>(["All"]);
  const [allMedia, setAllMedia] = useState<MediaPost[]>([]);
  const [featuredMedia, setFeaturedMedia] = useState<MediaPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        
        // Fetch media types
        const typesRes = await api.getMediaTypes();
        if (typesRes.data?.success) {
          setMediaTypes(["All", ...(typesRes.data.data || [])]);
        }
        
        // Fetch all media
        const mediaRes = await api.getMediaPosts();
        if (mediaRes.data?.success) {
          setAllMedia(mediaRes.data.data || []);
        }
        
        // Fetch featured media
        const featuredRes = await api.getFeaturedMedia();
        if (featuredRes.data?.success) {
          setFeaturedMedia(featuredRes.data.data || []);
        }
        
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load media");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredMedia = allMedia.filter(item => 
    selectedCategory === "All" || item.media_type === selectedCategory
  );

  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-5xl md:text-7xl font-bold tracking-tight`}>
              Media & Press
            </h1>
            <p className="mt-6 text-xl md:text-2xl text-neutral-800 max-w-3xl">
              Latest news, press releases, and media coverage about One Electronics.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Featured Media */}
      <section className="py-16 md:py-20 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-10">
            <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold`}>Featured Media</h2>
            <a href="#all-media" className="text-sm font-semibold underline underline-offset-4 hover:text-[#ffde59]">View all ↓</a>
          </div>
          {loading ? (
            <div className="text-center py-12">Loading featured media...</div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">Error: {error}</div>
          ) : featuredMedia.length === 0 ? (
            <div className="text-center py-12 text-neutral-600">No featured media available</div>
          ) : (
            (() => {
              const primary = featuredMedia[0];
              const secondary = featuredMedia.slice(1,3);
              return (
                <div className="grid gap-8 md:grid-cols-12">
                  {/* Left: static hero image (non-clickable) */}
                  <Reveal delay={0} className="md:col-span-5">
                    <div className="block h-full select-none" aria-label="Featured media hero image">
                      <div className="relative w-full h-[420px] md:h-[560px] rounded-2xl overflow-hidden bg-neutral-200 shadow-sm ring-1 ring-black/5">
                        <Image
                          src={'/media p.jpg'}
                          alt={primary.title}
                          fill
                          priority
                          className="object-cover transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 40vw, 40vw"
                        />
                      </div>
                    </div>
                  </Reveal>

                  {/* Right: primary card + stacked secondary cards */}
                  <div className="md:col-span-7 flex flex-col gap-10">
                    {/* Primary feature card */}
                    <Reveal delay={0.06}>
                      <article className="bg-white rounded-2xl overflow-hidden border border-neutral-200 hover:shadow-lg transition-shadow">
                        <Link href={`/media/${primary.id}`} className="group block">
                          <div className="relative aspect-[16/9] bg-neutral-100 overflow-hidden">
                            <Image
                              src={primary.image ? primary.image : '/media p.jpg'}
                              alt={primary.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 60vw"
                            />
                          </div>
                          <div className="p-6">
                            <div className="flex items-center gap-3 mb-3">
                              <span className="px-3 py-1 bg-[#ffde59] text-sm font-semibold rounded-full">{primary.media_type}</span>
                              <span className="text-sm text-neutral-500">{new Date(primary.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            </div>
                            <h3 className={`${fraunces.className} text-xl md:text-2xl font-semibold mb-2 group-hover:text-[#ffde59] transition-colors`}>{primary.title}</h3>
                            <p className="text-neutral-700 text-sm line-clamp-3 mb-3">{primary.short_details}</p>
                            <span className="inline-block text-sm font-semibold underline underline-offset-4 group-hover:text-[#ffde59]">Read more →</span>
                          </div>
                        </Link>
                      </article>
                    </Reveal>

                    {/* Secondary cards */}
                    <div className="flex flex-col gap-8">
                      {secondary.map((item,i) => (
                        <Reveal key={item.id} delay={(i+1)*0.08 + 0.06}>
                          <Link href={`/media/${item.id}`} className="group block">
                            <article className="bg-white rounded-2xl overflow-hidden border border-neutral-200 hover:shadow-lg transition-shadow">
                              <div className="relative aspect-[16/9] bg-neutral-100 overflow-hidden">
                                {item.image ? (
                                  <Image
                                    src={item.image}
                                    alt={item.title}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 60vw"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-neutral-200 text-neutral-500">No image</div>
                                )}
                              </div>
                              <div className="p-6">
                                <div className="flex items-center gap-3 mb-3">
                                  <span className="px-3 py-1 bg-[#ffde59] text-sm font-semibold rounded-full">{item.media_type}</span>
                                  <span className="text-sm text-neutral-500">{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                </div>
                                <h3 className={`${fraunces.className} text-xl font-semibold mb-2 group-hover:text-[#ffde59] transition-colors`}>{item.title}</h3>
                                <p className="text-neutral-700 text-sm line-clamp-3 mb-3">{item.short_details}</p>
                                <span className="inline-block text-sm font-semibold underline underline-offset-4 group-hover:text-[#ffde59]">Read more →</span>
                              </div>
                            </article>
                          </Link>
                        </Reveal>
                      ))}
                      {secondary.length === 0 && (
                        <div className="text-neutral-600">Add more featured media to fill this space.</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      </section>

      {/* Media Items */}
      <section className="py-20 md:py-28">
        <div id="all-media" className="max-w-7xl mx-auto px-6">
          {/* Category Filter */}
          <div className="mb-12 flex gap-2 flex-wrap justify-center">
            {mediaTypes.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full font-medium transition ${
                  selectedCategory === cat
                    ? "bg-black text-white"
                    : "bg-neutral-100 hover:bg-neutral-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Media Grid */}
          {loading ? (
            <div className="text-center py-12">Loading media...</div>
          ) : filteredMedia.length === 0 ? (
            <div className="text-center py-12 text-neutral-600">No media found in category "{selectedCategory}"</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              {filteredMedia.map((item, i) => (
                <Reveal key={item.id} delay={i * 0.1}>
                  <Link href={`/media/${item.id}`} className="group block">
                    <article className="bg-white rounded-2xl overflow-hidden border border-neutral-200 hover:shadow-lg transition-shadow">
                      <div className="relative aspect-[16/10] bg-neutral-100 overflow-hidden">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 768px) 100vw, 50vw"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-neutral-200 text-neutral-500">No image</div>
                        )}
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="px-3 py-1 bg-[#ffde59] text-sm font-semibold rounded-full">
                            {item.media_type}
                          </span>
                          <span className="text-sm text-neutral-500">{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <h3 className={`${fraunces.className} text-2xl font-semibold mb-2 group-hover:text-[#ffde59] transition-colors`}>
                          {item.title}
                        </h3>
                        <p className="text-neutral-700">{item.short_details}</p>
                      </div>
                    </article>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Press Kit CTA */}
      <section className="py-20 md:py-28 bg-[#ffde59]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold mb-6`}>
            Press & Media Kit
          </h2>
          <p className="text-xl text-neutral-800 mb-8">
            Download our official logos, product images, and press materials for media coverage.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button className="px-8 py-4 bg-black text-white rounded-full font-semibold hover:bg-[#191919] hover:text-[#ffde59] transition">
              Download Press Kit
            </button>
            <button className="px-8 py-4 border-2 border-black rounded-full font-semibold hover:bg-[#191919] hover:text-[#ffde59] transition">
              Contact PR Team
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
