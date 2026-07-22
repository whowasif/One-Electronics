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

interface BlogPost {
  id: number;
  blog_type: string;
  date: string;
  duration: string | null;
  picture: string | null;
  title: string;
  full_blog: string;
  short_details: string | null;
  featured: boolean;
}

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [blogTypes, setBlogTypes] = useState<string[]>(["All"]);
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);
  const [featuredPosts, setFeaturedPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        
        // Fetch blog types
        const typesRes = await api.getBlogTypes();
        if ((typesRes.data as any)?.success) {
          setBlogTypes(["All", ...((typesRes.data as any).data || [])]);
        }
        
        // Fetch all blogs
        const blogsRes = await api.getBlogPosts();
        if ((blogsRes.data as any)?.success) {
          setAllPosts((blogsRes.data as any).data || []);
        }
        
        // Fetch featured blogs
        const featuredRes = await api.getFeaturedBlogs();
        if ((featuredRes.data as any)?.success) {
          setFeaturedPosts((featuredRes.data as any).data || []);
        }
        
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load blogs");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredPosts = allPosts
    .filter(post => selectedCategory === "All" || post.blog_type === selectedCategory)
    .filter(post => searchQuery === "" || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.short_details && post.short_details.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-5xl md:text-7xl font-bold tracking-tight`}>
              Blog & Insights
            </h1>
            <p className="mt-6 text-xl md:text-2xl text-neutral-800 max-w-3xl">
              Stay updated with the latest trends, tips, and innovations in electronics.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Featured Posts (Redesigned 3-column layout) */}
      <section className="py-16 md:py-20 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-10">
            <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold`}>Featured Posts</h2>
            <a href="#all-posts" className="text-sm font-semibold underline underline-offset-4 hover:text-[#ffde59]">View all ↓</a>
          </div>
          {loading ? (
            <div className="text-center py-12">Loading featured posts...</div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">Error: {error}</div>
          ) : featuredPosts.length < 1 ? (
            <div className="text-center py-12 text-neutral-600">No featured posts available</div>
          ) : (
            (() => {
              const primary = featuredPosts[0];
              const secondary = featuredPosts.slice(1,3);
              return (
                <div className="grid gap-8 md:grid-cols-12">
                  {/* Left: Primary image only */}
                  <Reveal delay={0} className="md:col-span-5">
                    <div className="block h-full select-none" aria-label="Featured image">
                      <div className="relative w-full h-[420px] md:h-[560px] rounded-2xl overflow-hidden bg-neutral-200 shadow-sm ring-1 ring-black/5">
                        <Image
                          src={'/blog p.jpg'}
                          alt={primary.title}
                          fill
                          priority
                          className="object-cover transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 40vw, 40vw"
                        />
                      </div>
                    </div>
                  </Reveal>

                  {/* Right: Primary feature card + secondary stacked cards */}
                  <div className="md:col-span-7 flex flex-col gap-10">
                    {/* Primary feature card styled like secondary cards */}
                    <Reveal delay={0.06} className="">
                      <article className="h-full">
                        <Link href={`/blog/${primary.id}`} className="group block">
                          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-neutral-200 mb-4 shadow-sm ring-1 ring-black/5">
                            <Image
                              src={primary.picture ? primary.picture : '/blog p.jpg'}
                              alt={primary.title}
                              fill
                              priority
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 60vw"
                            />
                          </div>
                          <div className="flex items-center gap-3 mb-3">
                            <span className="px-3 py-1 bg-[#ffde59] text-sm font-semibold rounded-full">{primary.blog_type}</span>
                            <span className="text-sm text-neutral-500">{new Date(primary.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                          <h3 className={`${fraunces.className} text-xl md:text-2xl font-semibold mb-2 group-hover:text-[#ffde59] transition-colors`}>{primary.title}</h3>
                          <p className="text-neutral-700 text-sm line-clamp-3 mb-3">{primary.short_details || 'Read more...'}</p>
                          <span className="inline-block text-sm font-semibold underline underline-offset-4 group-hover:text-[#ffde59]">Read more →</span>
                        </Link>
                      </article>
                    </Reveal>

                    {/* Secondary featured posts */}
                    <div className="flex flex-col gap-8">
                      {secondary.map((post, i) => (
                        <Reveal key={post.id} delay={(i+1)*0.08 + 0.06} className="">
                          <article className="h-full">
                            <Link href={`/blog/${post.id}`} className="group block">
                              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-neutral-200 mb-4 shadow-sm ring-1 ring-black/5">
                                {post.picture ? (
                                  <Image
                                    src={post.picture}
                                    alt={post.title}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 60vw"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-neutral-500">No image</div>
                                )}
                              </div>
                              <div className="flex items-center gap-3 mb-3">
                                <span className="px-3 py-1 bg-[#ffde59] text-sm font-semibold rounded-full">{post.blog_type}</span>
                                <span className="text-sm text-neutral-500">{new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                              </div>
                              <h3 className={`${fraunces.className} text-xl font-semibold mb-2 group-hover:text-[#ffde59] transition-colors`}>{post.title}</h3>
                              <p className="text-neutral-700 text-sm line-clamp-3 mb-3">{post.short_details || 'Read more...'}</p>
                              <span className="inline-block text-sm font-semibold underline underline-offset-4 group-hover:text-[#ffde59]">Read more →</span>
                            </Link>
                          </article>
                        </Reveal>
                      ))}
                      {secondary.length === 0 && (
                        <div className="text-neutral-600">Add more featured posts to fill this space.</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section id="all-posts" className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6">
          {/* Filter Bar */}
          <div className="mb-12">
            <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
              <div className="flex gap-2 flex-wrap">
                {blogTypes.map(cat => (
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
              <input
                type="search"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-4 py-2 border-2 border-neutral-200 rounded-xl focus:border-[#ffde59] focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">Loading blog posts...</div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-12 text-neutral-600">
              {searchQuery ? `No posts found for "${searchQuery}"` : `No posts found in category "${selectedCategory}"`}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post, i) => (
                <Reveal key={post.id} delay={i * 0.1}>
                  <article className="group cursor-pointer">
                    <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-neutral-200 mb-4">
                      {post.picture ? (
                        <Image
                          src={post.picture}
                          alt={post.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-neutral-300 text-neutral-500">No image</div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 bg-[#ffde59] text-sm font-semibold rounded-full">
                        {post.blog_type}
                      </span>
                      <span className="text-sm text-neutral-500">{new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      {post.duration && <span className="text-sm text-neutral-500">• {post.duration}</span>}
                    </div>
                    <Link href={`/blog/${post.id}`} className="block">
                      <h3 className={`${fraunces.className} text-2xl font-semibold mb-2 group-hover:text-[#ffde59] transition-colors`}>
                        {post.title}
                      </h3>
                    </Link>
                    <p className="text-neutral-700 mb-4">{post.short_details || 'Read more...'}</p>
                    <Link href={`/blog/${post.id}`} className="text-[#191919] font-semibold hover:underline">
                      Read more →
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 md:py-28 bg-[#ffde59]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold mb-6`}>
            Subscribe to Our Newsletter
          </h2>
          <p className="text-xl text-neutral-800 mb-8">
            Get the latest articles and industry insights delivered to your inbox.
          </p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-4 rounded-full focus:outline-none focus:ring-2 focus:ring-[#191919]"
            />
            <button
              type="submit"
              className="px-8 py-4 bg-black text-white rounded-full font-semibold hover:bg-neutral-800 transition"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
