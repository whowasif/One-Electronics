"use client";

import React, { useState } from "react";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";
import Toast from "../components/Toast";
import api from "@/lib/api";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function BusinessCorporatePage() {
  const [formData, setFormData] = useState({
    name: "",
    organization: "",
    email: "",
    phone: "",
    project_type: "",
    budget_range: "",
    timeline: "",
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          full_name: formData.name,
          organization: formData.organization || null,
          email: formData.email,
          phone: formData.phone || null,
          project_type: formData.project_type || null,
          budget_range: formData.budget_range || null,
          timeline: formData.timeline || null,
          message_project_detail: formData.message || null,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        console.error("Business API error", body);
        setStatus("error");
        setToast("Failed to submit. Please try again.");
        return;
      }

      setStatus("success");
      setToast("Inquiry submitted. We'll contact you shortly.");
      setFormData({ name: "", organization: "", email: "", phone: "", project_type: "", budget_range: "", timeline: "", message: "" });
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
            <h1 className={`${fraunces.className} text-4xl md:text-6xl font-bold tracking-tight`}>Business & Corporate</h1>
            <p className="mt-4 text-lg text-neutral-800 max-w-3xl">Corporate solutions, bulk procurement and partnership opportunities.</p>
          </Reveal>
        </div>
      </section>

      {/* Content + Form */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <Reveal>
              <div>
                <h2 className={`${fraunces.className} text-3xl font-semibold mb-4`}>Work with us</h2>
                <p className="text-neutral-700 mb-4">We partner with organizations to deliver custom solutions across retail, hospitality, and enterprise deployments. Our team supports procurement, integration and post-sales service.</p>
                <p className="text-neutral-700 mb-4">Whether you're planning a large rollout or a one-off corporate purchase, we provide tailored pricing, dedicated account support, and project management to meet timelines and compliance needs.</p>
                <p className="text-neutral-700">Reach out with your project details and our business team will follow up to discuss feasibility, timelines, and next steps.</p>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="bg-[#ffde59] p-8 md:p-12 rounded-2xl">
                <h2 className={`${fraunces.className} text-3xl font-semibold mb-6`}>Business Inquiry</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Name *</label>
                    <input required name="name" id="biz-name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="Your full name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Organization</label>
                    <input name="organization" id="biz-organization" value={formData.organization} onChange={(e) => setFormData({...formData, organization: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="Company or organization" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Email *</label>
                      <input required type="email" name="email" id="biz-email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="you@org.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone</label>
                      <input name="phone" id="biz-phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="+8801XXXXXXXXX" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Project Type / Partnership Type</label>
                    <select name="project_type" id="biz-project" value={formData.project_type} onChange={(e) => setFormData({...formData, project_type: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none">
                      <option value="">Select type</option>
                      <option>Bulk Purchase</option>
                      <option>Integration / Systems</option>
                      <option>Reseller Partnership</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Budget Range</label>
                    <select name="budget_range" id="biz-budget" value={formData.budget_range} onChange={(e) => setFormData({...formData, budget_range: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none">
                      <option value="">Select budget</option>
                      <option>&lt; $5,000</option>
                      <option>$5,000 - $25,000</option>
                      <option>$25,000+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Timeline</label>
                    <input name="timeline" id="biz-timeline" value={formData.timeline} onChange={(e) => setFormData({...formData, timeline: e.target.value})} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none" placeholder="e.g. Q1 2026" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Message / Project Details</label>
                    <textarea name="message" id="biz-message" value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})} rows={5} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none resize-none" placeholder="Briefly describe the project or partnership opportunity." />
                  </div>
                  <button type="submit" disabled={status === "loading"} className="w-full px-8 py-4 bg-black hover:bg-neutral-800 text-white rounded-xl font-semibold transition disabled:opacity-50">{status === "loading" ? "Submitting..." : "Send Inquiry"}</button>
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
