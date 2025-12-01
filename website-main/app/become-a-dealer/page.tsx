"use client";

import React, { useState } from "react";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";
import Toast from "../components/Toast";
import api from "@/lib/api";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function BecomeDealerPage() {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    location: "",
    years_in_business: "",
    product_interest: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle"|"loading"|"success"|"error">("idle");
  const [toast, setToast] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // basic front-end validation
    if (!formData.name || !formData.email) {
      setToast("Name and email are required.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formData.email)) {
      setToast("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setToast(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dealer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          full_name: formData.name,
          company_name: formData.company || null,
          email: formData.email,
          phone: formData.phone || null,
          business_location: formData.location || null,
          years_in_business: formData.years_in_business || null,
          product_interest: formData.product_interest || null,
          message_notes: formData.message || null,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        console.error("Dealer API error", body);
        setStatus("error");
        setToast("Failed to submit. Please try again.");
        return;
      }

      setStatus("success");
      setToast("Application submitted. We'll be in touch.");
      setFormData({ name: "", company: "", email: "", phone: "", location: "", years_in_business: "", product_interest: "", message: "" });
    } catch (err) {
      console.error(err);
      setStatus("error");
      setToast("An error occurred. Please try again.");
    }
  };

  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-28 pb-20 md:pt-36 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-4xl md:text-6xl font-bold tracking-tight`}>Become a Dealer</h1>
            <p className="mt-4 text-lg text-neutral-800 max-w-3xl">Partner with us to bring world-class electronics to your customers.</p>
          </Reveal>
        </div>
      </section>

      {/* Content + Form */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <Reveal>
              <div>
                <h2 className={`${fraunces.className} text-3xl font-semibold mb-4`}>Why become a dealer?</h2>
                <p className="text-neutral-700 mb-4">As an authorized dealer, you'll gain access to our full product range, priority support, and attractive margins. We work with partners who value quality, reliability, and long-term relationships.</p>
                <p className="text-neutral-700 mb-4">Joining our dealer program helps you diversify your offerings, receive training and marketing materials, and participate in cooperative promotions tailored for your market.</p>
                <p className="text-neutral-700">Benefits include dedicated account management, access to warranty and service parts, early notice of new product launches, and volume discounts for bulk orders.</p>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="bg-[#ffde59] p-8 md:p-12 rounded-2xl">
                <h2 className={`${fraunces.className} text-3xl font-semibold mb-6`}>Apply to Become a Dealer</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Name *</label>
                    <input required name="name" id="dealer-name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="Your full name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Company Name</label>
                    <input name="company" id="dealer-company" value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="Company or store name" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Email *</label>
                      <input required type="email" name="email" id="dealer-email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="you@company.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone</label>
                      <input name="phone" id="dealer-phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="+8801XXXXXXXXX" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Business Location</label>
                    <input name="location" id="dealer-location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="City, Country" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Years in Business</label>
                    <input name="years_in_business" id="dealer-years" value={formData.years_in_business} onChange={(e) => setFormData({...formData, years_in_business: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="e.g. 5" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Product Interest</label>
                    <select name="product_interest" id="dealer-interest" value={formData.product_interest} onChange={(e) => setFormData({...formData, product_interest: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none">
                      <option value="">Select product category</option>
                      <option>Consumer Electronics</option>
                      <option>Accessories</option>
                      <option>Commercial Solutions</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Message / Notes</label>
                    <textarea name="message" id="dealer-message" value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})} rows={5} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none resize-none" placeholder="Tell us about your business, customer base, or any questions." />
                  </div>
                  <button type="submit" disabled={status === "loading"} className="w-full px-8 py-4 bg-black hover:bg-neutral-800 text-white rounded-xl font-semibold transition disabled:opacity-50">{status === "loading" ? "Submitting..." : "Apply Now"}</button>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </main>
  );
}
