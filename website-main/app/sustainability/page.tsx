"use client";

import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import Image from "next/image";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function SustainabilityPage() {
  return (
    <main className={`${jakarta.className} w-full min-w-0 text-[#191919] bg-white overflow-x-hidden`}>
      <SiteNav />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight`}>
              Sustainability
            </h1>
            <p className="mt-4 sm:mt-6 text-lg sm:text-xl md:text-2xl max-w-3xl">
              Building a greener future through responsible manufacturing and eco-friendly practices.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Commitment Section */}
      <section className="py-16 sm:py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-8 sm:gap-12 items-center">
            <Reveal>
              <div>
                <h2 className={`${fraunces.className} text-2xl sm:text-3xl md:text-5xl font-semibold mb-4 sm:mb-6`}>
                  Our Commitment
                </h2>
                <p className="text-base sm:text-lg text-neutral-700 mb-4">
                  At One Electronics, sustainability isn't just a buzzword—it's woven into every aspect of our operations. From sourcing raw materials to delivering finished products, we prioritize environmental responsibility.
                </p>
                <p className="text-base sm:text-lg text-neutral-700">
                  We believe that quality electronics and environmental stewardship go hand in hand, and we're committed to reducing our carbon footprint while delivering exceptional products.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-neutral-200">
                <Image
                  src="/istockphoto-1687720497-612x612.jpg"
                  alt="Sustainability commitment"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Initiatives */}
      <section className="py-16 sm:py-20 md:py-28 bg-gradient-to-br from-[#ffde59] to-[#ffc700]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal>
            <h2 className={`${fraunces.className} text-2xl sm:text-3xl md:text-5xl font-semibold text-center mb-12 sm:mb-16`}>
              Our Initiatives
            </h2>
          </Reveal>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                title: "Renewable Energy",
                desc: "Our Gazipur facility is powered by 60% solar energy, reducing our carbon emissions significantly.",
                icon: "☀️"
              },
              {
                title: "Waste Reduction",
                desc: "Zero-waste manufacturing process with 95% recycling rate across all production lines.",
                icon: "♻️"
              },
              {
                title: "Eco-Friendly Materials",
                desc: "Using recyclable and biodegradable packaging materials for all our products.",
                icon: "🌱"
              },
              {
                title: "Water Conservation",
                desc: "Rainwater harvesting and water recycling systems reduce consumption by 40%.",
                icon: "💧"
              },
              {
                title: "Green Logistics",
                desc: "Electric vehicle fleet for local deliveries and optimized shipping routes.",
                icon: "🚛"
              },
              {
                title: "Employee Programs",
                desc: "Sustainability training and incentives for eco-friendly commuting options.",
                icon: "👥"
              },
            ].map((initiative, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="bg-white p-8 rounded-2xl shadow-sm hover:bg-[#ffde59] hover:shadow-md transition-all duration-300 group">
                  <div className="text-4xl mb-4">{initiative.icon}</div>
                  <h3 className={`${fraunces.className} text-2xl font-semibold mb-3`}>{initiative.title}</h3>
                  <p className="text-neutral-700">{initiative.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Goals */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold text-center mb-16`}>
              2030 Goals
            </h2>
          </Reveal>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              { target: "Carbon Neutral", desc: "Achieve 100% carbon neutrality across all operations" },
              { target: "100% Renewable", desc: "Power all facilities with renewable energy sources" },
              { target: "Zero Waste", desc: "Eliminate all landfill waste from manufacturing" },
              { target: "Sustainable Supply Chain", desc: "Partner only with eco-certified suppliers" },
            ].map((goal, i) => (
              <Reveal key={i} delay={i * 0.15}>
                <div className="p-8 rounded-2xl bg-gradient-to-br from-[#ffde59] to-[#ffc700] border-2 border-[#ffc700]">
                  <h3 className={`${fraunces.className} text-2xl font-semibold mb-2 text-white`}>
                    {goal.target}
                  </h3>
                  <p className="text-white">{goal.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20 md:py-28 bg-[#ffde59]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <Reveal>
            <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold mb-6`}>
              Certified & Recognized
            </h2>
            <p className="text-xl text-neutral-800 mb-12 max-w-3xl mx-auto">
              Our sustainability efforts have earned us international recognition and certifications.
            </p>
          </Reveal>
          <div className="flex flex-wrap justify-center gap-6">
            {["ISO 14001", "Energy Star", "Green Business", "Carbon Trust"].map((cert, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="bg-white px-8 py-4 rounded-full font-semibold shadow-sm">
                  {cert}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
