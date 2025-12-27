"use client";

import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import Image from "next/image";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";
import OurStorySection from "../components/OurStorySection";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function OurStoryPage() {
  return (
    <main className={`${jakarta.className} w-full min-w-0 text-[#191919] bg-white overflow-x-hidden`}>
      <SiteNav />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 md:pt-36 md:pb-24">
          <Reveal>
            <h1 className={`${fraunces.className} text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight`}>
              Our Story
            </h1>
            <p className="mt-4 sm:mt-6 text-lg sm:text-xl text-neutral-800 max-w-3xl">
              Crafting excellence in electronics since our inception. A journey of innovation, quality, and dedication.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Story Content */}
      <OurStorySection />

      {/* Timeline Section */}
      <section className="bg-white py-16 sm:py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className={`${fraunces.className} text-3xl sm:text-4xl font-semibold text-center mb-12 sm:mb-16`}>
            Our Journey
          </h2>
          <div className="space-y-8 sm:space-y-12">
            {[
              { year: "2010", title: "Foundation", desc: "Started with a vision to revolutionize electronics manufacturing in Bangladesh." },
              { year: "2015", title: "Expansion", desc: "Opened our state-of-the-art facility in Gazipur with cutting-edge technology." },
              { year: "2020", title: "Innovation", desc: "Launched our sustainable manufacturing initiative and received ISO certifications." },
              { year: "2025", title: "Global Reach", desc: "Expanded exports to 15+ countries while maintaining quality excellence." },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="flex gap-4 sm:gap-8 md:gap-10 items-start">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-[#ffde59] flex items-center justify-center">
                      <span className={`${fraunces.className} text-lg sm:text-xl md:text-2xl font-bold`}>{item.year}</span>
                    </div>
                  </div>
                  <div className="flex-1 pt-2 sm:pt-3 md:pt-4">
                    <h3 className={`${fraunces.className} text-xl sm:text-2xl font-semibold mb-2`}>{item.title}</h3>
                    <p className="text-neutral-700 text-base sm:text-lg">{item.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="bg-[#ffde59] py-16 sm:py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className={`${fraunces.className} text-3xl sm:text-4xl font-semibold text-center mb-12 sm:mb-16`}>
            Our Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              { title: "Quality First", desc: "Every product undergoes rigorous testing to ensure the highest standards." },
              { title: "Innovation", desc: "Continuously pushing boundaries with cutting-edge technology and design." },
              { title: "Sustainability", desc: "Committed to eco-friendly practices and responsible manufacturing." },
            ].map((value, i) => (
              <Reveal key={i} delay={i * 0.15}>
                <div className="bg-white p-8 rounded-2xl shadow-sm">
                  <h3 className={`${fraunces.className} text-2xl font-semibold mb-3`}>{value.title}</h3>
                  <p className="text-neutral-700">{value.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
