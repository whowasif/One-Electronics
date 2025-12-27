"use client";

import React, { useState } from "react";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";
import Toast from "../components/Toast";
import api from "@/lib/api";
import { useContactInfo } from "../hooks/useContactInfo";
import { parseEmails, parsePhones, parseCoordinates } from "@/lib/types";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function ContactPage() {
  const { contactInfo } = useContactInfo();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [toast, setToast] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const response = await api.submitContact(formData);
      if (response.error) {
        setStatus("error");
        setToast("Failed to send message. Please try again.");
      } else {
        setStatus("success");
        setToast("Message sent successfully!");
        setFormData({ name: "", email: "", subject: "", message: "" });
      }
    } catch (error) {
      setStatus("error");
      setToast("An error occurred. Please try again.");
    }
  };

  const emails = parseEmails(contactInfo?.emails);
  const phones = parsePhones(contactInfo?.phones);
  const coords = parseCoordinates(contactInfo?.address_coordinate);

  return (
    <main className={`${jakarta.className} w-full min-w-0 text-[#191919] bg-white overflow-x-hidden`}>
      <SiteNav />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight`}>
              Contact Us
            </h1>
            <p className="mt-4 sm:mt-6 text-lg sm:text-xl md:text-2xl text-neutral-800 max-w-3xl">
              We'd love to hear from you.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 sm:py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-8 sm:gap-12">
            {/* Contact Form */}
            <Reveal>
              <div className="bg-[#ffde59] p-6 sm:p-8 md:p-12 rounded-2xl">
                <h2 className={`${fraunces.className} text-2xl sm:text-3xl font-semibold mb-6 sm:mb-8`}>Send us a Message</h2>
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none transition"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none transition"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Subject</label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({...formData, subject: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none transition"
                      placeholder="What is this about?"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Message *</label>
                    <textarea
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      rows={6}
                      className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white focus:border-black focus:outline-none transition resize-none"
                      placeholder="Tell us more..."
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="w-full px-8 py-4 bg-black hover:bg-neutral-800 text-white rounded-xl font-semibold transition disabled:opacity-50"
                  >
                    {status === "loading" ? "Sending..." : "Send Message"}
                  </button>
                </form>
              </div>
            </Reveal>

            {/* Contact Info */}
            <Reveal delay={0.2}>
              <div className="space-y-8">
                <div>
                  <h2 className={`${fraunces.className} text-3xl font-semibold mb-6`}>Contact Information</h2>
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-[#ffde59] rounded-full flex items-center justify-center text-xl">
                        📍
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Head Office</h3>
                        <p className="text-neutral-700 whitespace-pre-line">
                          {contactInfo?.head_quarter || "123 Maker Street\nDhaka 1205, Bangladesh"}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-[#ffde59] rounded-full flex items-center justify-center text-xl">
                        🏭
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Factory</h3>
                        <p className="text-neutral-700 whitespace-pre-line">
                          {contactInfo?.factory || "Plot A-17, Industrial Zone\nGazipur, Bangladesh"}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-[#ffde59] rounded-full flex items-center justify-center text-xl">
                        📧
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Email</h3>
                        <div className="text-neutral-700">
                          {emails.map((email, idx) => (
                            <div key={idx}>
                              <a href={`mailto:${email}`} className="hover:underline">{email}</a>
                            </div>
                          ))}
                          {emails.length === 0 && (
                            <>
                              <a href="mailto:info@one-electronics.com" className="hover:underline">info@one-electronics.com</a><br/>
                              <a href="mailto:sales@one-electronics.com" className="hover:underline">sales@one-electronics.com</a>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-[#ffde59] rounded-full flex items-center justify-center text-xl">
                        📞
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Phone</h3>
                        <div className="text-neutral-700">
                          {phones.map((phone, idx) => (
                            <div key={idx}>{phone}</div>
                          ))}
                          {phones.length === 0 && (
                            <>
                              +880-2-123-4567<br/>
                              +880-1711-123456
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-[#ffde59] rounded-full flex items-center justify-center text-xl">
                        ⏰
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Business Hours</h3>
                        <p className="text-neutral-700 whitespace-pre-line">
                          {contactInfo?.business_hours || "Sunday - Thursday: 9:00 AM - 6:00 PM\nFriday: Closed\nSaturday: 10:00 AM - 4:00 PM"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive Map (OpenStreetMap + Leaflet) */}
                <LeafletMap coordinate={contactInfo?.address_coordinate} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </main>
  );
}

function LeafletMap({ coordinate }: { coordinate?: string }) {
  const [loaded, setLoaded] = useState(false);
  const mapId = "contact-map";
  
  // Parse coordinates from database
  const coords = coordinate ? parseCoordinates(coordinate) : null;
  const defaultCoords = { lat: 23.7808, lng: 90.4221 }; // Dhaka default
  const mapCoords = coords || defaultCoords;

  // Load Leaflet CSS/JS on the client
  React.useEffect(() => {
    const cssId = "leaflet-css";
    const jsId = "leaflet-js";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    const loadScript = () => {
      if ((window as any).L) {
        setLoaded(true);
        return;
      }
      const script = document.createElement("script");
      script.id = jsId;
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = () => setLoaded(true);
      document.body.appendChild(script);
    };
    loadScript();
  }, []);

  React.useEffect(() => {
    if (!loaded) return;
    const L = (window as any).L;
    if (!L) return;
    
    let map = L.map(mapId).setView([mapCoords.lat, mapCoords.lng], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);
    L.marker([mapCoords.lat, mapCoords.lng])
      .addTo(map)
      .bindPopup("One Electronics - Head Office")
      .openPopup();
    
    return () => { map.remove(); };
  }, [loaded, mapCoords.lat, mapCoords.lng]);

  return (
    <div className="aspect-video rounded-2xl overflow-hidden border border-neutral-200">
      <div id={mapId} className="w-full h-full" />
    </div>
  );
}
