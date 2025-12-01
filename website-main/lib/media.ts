// lib/media.ts
export type MediaItem = {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  date: string;
  featured?: boolean;
};

export const allMedia: MediaItem[] = [
  {
    slug: "visionary-leadership-bsia-president",
    title: "Visionary Leadership: Mr. M. A. Jabbar Appointed BSIA President",
    excerpt: "Industry veteran brings decades of experience to lead Bangladesh's electronics sector forward.",
    image: "https://placehold.co/600x400/f5f5f5/333?text=Leadership",
    category: "Press Release",
    date: "Nov 20, 2025",
    featured: true,
  },
  {
    slug: "award-excellence-manufacturing",
    title: "One Electronics Wins Excellence in Manufacturing Award",
    excerpt: "Recognized for outstanding quality standards and innovation in electrical components.",
    image: "https://placehold.co/600x400/f5f5f5/333?text=Award",
    category: "Awards",
    date: "Nov 10, 2025",
    featured: true,
  },
  {
    slug: "sustainability-milestone-2025",
    title: "Achieving Carbon Neutral Production Milestone",
    excerpt: "Our commitment to sustainable manufacturing reaches new heights with 50% emission reduction.",
    image: "https://placehold.co/600x400/f5f5f5/333?text=Sustainability",
    category: "Announcements",
    date: "Oct 25, 2025",
  },
  {
    slug: "industry-expo-participation",
    title: "One Electronics Showcases Innovation at Industry Expo 2025",
    excerpt: "Latest smart home products and IoT solutions unveiled at national trade fair.",
    image: "https://placehold.co/600x400/f5f5f5/333?text=Expo",
    category: "Events",
    date: "Oct 15, 2025",
  },
];

export const featuredMedia = allMedia.filter(m => m.featured);
