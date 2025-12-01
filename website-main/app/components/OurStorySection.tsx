"use client";

import Image from "next/image";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"] });
const jakarta  = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"] });

type Props = {
  imageSrc?: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  ctaText?: string;
  ctaHref?: string;
};

export default function OurStorySection({
  imageSrc = "/story-2.jpg",
  eyebrow = "OUR STORY",
  title = "Welcome to One Electronics –\nIlluminating Innovations for a Sustainable Future",
  body = "One is more than just a lighting company; instead, it's a promise of a renewed and pleasant future. Without a doubt, One Electronics is a trustable path to a more natural, humane and environmental future.",
  ctaText = "Learn More",
  ctaHref = "/our-story",
}: Props) {
  return (
    <section className={`${jakarta.className} relative`}>
      <div className="max-w-7xl mx-auto px-6 py-16 md:py-24">
        <div className="grid md:grid-cols-[1.1fr_1.4fr] gap-8 items-stretch">
          {/* Left: Image card */}
          <div className="relative rounded-2xl overflow-hidden shadow-xl ring-1 ring-black/10">
            <Image
              src={imageSrc}
              alt="Our Story"
              width={1280}
              height={1600}
              className="h-full w-full object-cover"
              priority
            />
          </div>

          {/* Right: soft gray panel */}
          <div className="relative rounded-2xl bg-neutral-200/70 ring-1 ring-black/10 px-6 md:px-10 py-10 md:py-14">
            <p className="text-sm tracking-[0.18em] text-[#d14f1f] font-semibold">
              {eyebrow}
            </p>
            <h2
              className={`mt-3 text-3xl md:text-5xl leading-tight font-semibold whitespace-pre-line ${fraunces.className}`}
            >
              {title}
            </h2>
            <p className="mt-5 text-neutral-700 max-w-2xl">
              {body}
            </p>

            <a
              href={ctaHref}
              className="mt-8 inline-flex w-max rounded-xl bg-[#d14f1f] px-6 py-3 text-white font-medium shadow-sm hover:brightness-105 active:translate-y-px transition"
            >
              {ctaText}
            </a>

            {/* subtle gradient footer gloss */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 rounded-b-2xl"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, rgba(0,0,0,.06))",
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
