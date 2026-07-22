"use client";
import React, { use as usePromise, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import SiteNav from '@/app/components/SiteNav';
import Reveal from '@/app/components/Reveal';
import { Plus_Jakarta_Sans, Fraunces } from 'next/font/google';
import api from '@/lib/api';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400','500','600','700'], display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin'], weight: ['400','600','700'], display: 'swap' });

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

export default function BlogReadingClient({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = usePromise(params); // slug is actually the blog ID
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPost() {
      try {
        setLoading(true);
        const res = await api.getBlogPost(slug);
        if ((res.data as any)?.success) {
          setPost((res.data as any).data);
        } else {
          setError('Blog post not found');
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load blog post');
      } finally {
        setLoading(false);
      }
    }
    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-24 text-center">
        <SiteNav />
        <div className="mt-24">Loading...</div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-24 text-center">
        <SiteNav />
        <h1 className="text-2xl font-semibold">Article not found</h1>
        <p className="mt-2 text-neutral-600">{error || 'This blog post may have been moved or removed.'}</p>
        <div className="mt-6">
          <Link href="/blog" className="inline-block rounded-md bg-black text-white px-4 py-2">Back to blog</Link>
        </div>
      </main>
    );
  }

  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-white/90 rounded-full text-sm font-semibold">{post.blog_type}</span>
              <span className="text-sm text-neutral-800">{new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              {post.duration && <span className="text-sm text-neutral-800">• {post.duration}</span>}
            </div>
            <h1 className={`${fraunces.className} text-5xl md:text-7xl font-bold tracking-tight`}>{post.title}</h1>
          </Reveal>
        </div>
      </section>

      {/* Article */}
      <section className="py-20 md:py-28">
        <div className="max-w-4xl mx-auto px-6">
          {post.picture && (
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-neutral-200 mb-8">
              <Image src={post.picture} alt={post.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 60vw" />
            </div>
          )}

          <article className="prose prose-neutral prose-lg max-w-none">
            <div dangerouslySetInnerHTML={{ __html: post.full_blog }} />
          </article>

          {/* Share / Back */}
          <div className="mt-10 flex flex-wrap gap-3">
            <button className="px-4 py-2 rounded-full bg-black text-white">Share</button>
            <Link href="/blog" className="px-4 py-2 rounded-full border border-neutral-300">Back to blog</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
