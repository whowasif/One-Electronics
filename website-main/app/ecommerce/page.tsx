"use client";

import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function EcommercePage() {
  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-5xl md:text-7xl font-bold tracking-tight`}>
              Shop Online
            </h1>
            <p className="mt-6 text-xl md:text-2xl text-neutral-800 max-w-3xl">
              Experience seamless online shopping with our comprehensive e-commerce platform.
            </p>
            <div className="mt-8">
              <Link 
                href="/products" 
                className="inline-flex items-center px-8 py-4 bg-[#191919] text-white rounded-full font-semibold hover:bg-neutral-800 transition"
              >
                Browse Products →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold text-center mb-16`}>
            Why Shop With Us
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Secure Payments",
                desc: "Multiple payment options with industry-standard security protocols.",
                icon: "🔒"
              },
              {
                title: "Fast Delivery",
                desc: "Express shipping across Bangladesh with real-time tracking.",
                icon: "🚚"
              },
              {
                title: "Easy Returns",
                desc: "Hassle-free 30-day return policy for your peace of mind.",
                icon: "↩️"
              },
              {
                title: "24/7 Support",
                desc: "Dedicated customer service team ready to assist you anytime.",
                icon: "💬"
              },
              {
                title: "Genuine Products",
                desc: "100% authentic products with manufacturer warranty.",
                icon: "✓"
              },
              {
                title: "Best Prices",
                desc: "Competitive pricing with regular offers and discounts.",
                icon: "💰"
              },
            ].map((feature, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="p-8 rounded-2xl bg-neutral-50 hover:bg-[#ffde59] transition-colors duration-300">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className={`${fraunces.className} text-2xl font-semibold mb-3`}>{feature.title}</h3>
                  <p className="text-neutral-700">{feature.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-28 bg-[#ffde59]">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold text-center mb-16`}>
            How It Works
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "1", title: "Browse", desc: "Explore our wide range of products" },
              { step: "2", title: "Select", desc: "Add items to your cart" },
              { step: "3", title: "Checkout", desc: "Complete secure payment" },
              { step: "4", title: "Receive", desc: "Get products delivered to your door" },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 0.15}>
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white flex items-center justify-center">
                    <span className={`${fraunces.className} text-3xl font-bold`}>{item.step}</span>
                  </div>
                  <h3 className={`${fraunces.className} text-2xl font-semibold mb-2`}>{item.title}</h3>
                  <p className="text-neutral-700">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className={`${fraunces.className} text-3xl md:text-5xl font-semibold mb-6`}>
            Ready to Start Shopping?
          </h2>
          <p className="text-xl text-neutral-700 mb-8">
            Join thousands of satisfied customers who trust us for their electrical needs.
          </p>
          <Link 
            href="/products" 
            className="inline-flex items-center px-8 py-4 bg-[#ffde59] text-[#191919] rounded-full font-semibold hover:bg-[#ffc700] transition"
          >
            Explore Products →
          </Link>
        </div>
      </section>
    </main>
  );
}
