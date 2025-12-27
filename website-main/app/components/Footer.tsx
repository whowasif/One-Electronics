"use client";

import Image from "next/image";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import Ballpit from "./Ballpit";
import Reveal from "./Reveal";
import { useContactInfo } from "../hooks/useContactInfo";
import { parseEmails, parsePhones } from "@/lib/types";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

export default function Footer() {
  const { contactInfo } = useContactInfo();
  
  const emails = contactInfo ? parseEmails(contactInfo.emails) : [];
  const phones = contactInfo ? parsePhones(contactInfo.phones) : [];
  const primaryEmail = emails[0] || "hello@one-electronics.com";
  const primaryPhone = phones[0] || "+880 10 0000 0000";

  return (
    <section id="footer" className="bg-[#191919] text-white">
      <div className="relative w-full">
        <Ballpit />
        
        {/* Main Footer Content */}
        <footer className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-16 md:py-24">
          <div className="grid gap-8 md:gap-10 grid-cols-1 md:grid-cols-12">
            {/* Left: Call to Action - 5 columns */}
            <div className="md:col-span-5">
              <Reveal>
                <h4 className={`text-2xl sm:text-3xl md:text-4xl font-semibold text-[#ffde59] leading-tight ${fraunces.className}`}>
                  Let's build something iconic.
                </h4>
              </Reveal>
              <Reveal>
                <p className="text-white/70 mt-3 text-sm sm:text-base">
                  Tell us about your project and timelines—we'll get back within 24 hours.
                </p>
              </Reveal>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a 
                  href={`mailto:${primaryEmail}`} 
                  className="inline-flex items-center rounded-full border border-white bg-white text-[#191919] px-5 py-2 text-sm font-medium hover:bg-[#ffde59] hover:border-[#ffde59] hover:text-black transition-all duration-200"
                >
                  Mail us
                </a>
                <a 
                  href="#top" 
                  className="inline-flex items-center rounded-full border border-white bg-transparent text-white px-5 py-2 text-sm font-medium hover:bg-white hover:text-[#191919] transition-all duration-200"
                >
                  Back to top
                </a>
              </div>
              <div className="mt-8">
                <Image
                  src="/qr code.jpg"
                  alt="One Electronics QR Code"
                  width={120}
                  height={120}
                  className="w-24 h-24 sm:w-28 sm:h-28 object-contain bg-white p-1 rounded-lg"
                />
              </div>
            </div>
            
            {/* Middle: Head Quarter - 3 columns */}
            <div className="md:col-span-3">
              <Reveal>
                <h5 className="font-semibold tracking-wide text-[#ffde59] text-base">Head Quarter</h5>
              </Reveal>
              <Reveal>
                <p className="mt-3 text-white/80 text-sm leading-relaxed whitespace-pre-line">
                  {contactInfo?.head_quarter || "260/1, Zinik Garden, Malibagh\nDhaka-1217"}
                </p>
              </Reveal>
              <div className="mt-4 space-y-2 text-sm">
                {emails.map((email, idx) => (
                  <p key={idx} className="flex flex-col sm:flex-row sm:items-center gap-1">
                    <span className="font-semibold text-[#ffde59]">Email:</span>
                    <a 
                      href={`mailto:${email}`} 
                      className="text-white/80 hover:text-[#ffde59] transition-colors duration-200"
                    >
                      {email}
                    </a>
                  </p>
                ))}
                {phones.map((phone, idx) => (
                  <p key={idx} className="flex flex-col sm:flex-row sm:items-center gap-1">
                    <span className="font-semibold text-[#ffde59]">Phone:</span>
                    <a 
                      href={`tel:${phone.replace(/\s/g, '')}`} 
                      className="text-white/80 hover:text-[#ffde59] transition-colors duration-200"
                    >
                      {phone}
                    </a>
                  </p>
                ))}
              </div>
            </div>
            
            {/* Right: Factory + Hotline - 4 columns */}
            <div className="md:col-span-4">
              <Reveal>
                <h5 className="font-semibold tracking-wide text-[#ffde59] text-base">Factory</h5>
              </Reveal>
              <Reveal>
                <p className="mt-3 text-white/80 text-sm leading-relaxed whitespace-pre-line">
                  {contactInfo?.factory || "14 Payridash Road, Sutrapur\nDhaka-1100"}
                </p>
              </Reveal>
              <div className="mt-6">
                <a 
                  href="tel:09611677820"
                  className="block hover:scale-105 transition-transform duration-200"
                >
                  <Image
                    src="/hotline.png"
                    alt="Hotline 09611677820"
                    width={260}
                    height={120}
                    className="w-full max-w-[200px] sm:max-w-[240px] object-contain"
                  />
                </a>
              </div>
            </div>
          </div>
        </footer>

        {/* Certification Badges */}
        <div className="relative z-10 py-8 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto flex flex-wrap justify-center items-center gap-4 sm:gap-6">
            <div className="bg-[#191919] p-3 rounded-lg hover:scale-110 hover:shadow-xl hover:shadow-[#ffde59]/30 transition-all duration-300 cursor-pointer">
              <Image
                src="/bsti.png"
                alt="BSTI Certified"
                width={80}
                height={80}
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                unoptimized
              />
            </div>
            <div className="bg-[#191919] p-3 rounded-lg hover:scale-110 hover:shadow-xl hover:shadow-[#ffde59]/30 transition-all duration-300 cursor-pointer">
              <Image
                src="/buet.png"
                alt="BUET Certified"
                width={80}
                height={80}
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                unoptimized
              />
            </div>
            <div className="bg-[#191919] p-3 rounded-lg hover:scale-110 hover:shadow-xl hover:shadow-[#ffde59]/30 transition-all duration-300 cursor-pointer">
              <Image
                src="/qc.png"
                alt="QC Certified"
                width={80}
                height={80}
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                unoptimized
              />
            </div>
            <div className="bg-[#191919] p-3 rounded-lg hover:scale-110 hover:shadow-xl hover:shadow-[#ffde59]/30 transition-all duration-300 cursor-pointer">
              <Image
                src="/recycle.png"
                alt="Recyclable"
                width={80}
                height={80}
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                unoptimized
              />
            </div>
            <div className="bg-[#191919] p-3 rounded-lg hover:scale-110 hover:shadow-xl hover:shadow-[#ffde59]/30 transition-all duration-300 cursor-pointer">
              <Image
                src="/iso.png"
                alt="ISO 9001 Certified"
                width={80}
                height={80}
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                unoptimized
              />
            </div>
          </div>
        </div>

        {/* Logo Section */}
        <div className="relative z-10 flex justify-center pb-12 px-4 sm:px-6">
          <Image
            src="/footer pic.png"
            alt="One Group One Electronics - Long-Lasting Safety"
            width={600}
            height={140}
            className="w-full max-w-md sm:max-w-lg object-contain"
          />
        </div>

        {/* Bottom Navigation Bar */}
        <div className="relative z-10 border-t border-white/10 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <nav className="flex flex-wrap justify-center items-center gap-3 sm:gap-6 text-xs sm:text-sm">
              <Link href="/our-story" className="text-white/80 hover:text-[#ffde59] transition-colors duration-200 font-medium">
                OUR STORY
              </Link>
              <span className="text-white/30">•</span>
              <Link href="/products" className="text-white/80 hover:text-[#ffde59] transition-colors duration-200 font-medium">
                PRODUCTS
              </Link>
              <span className="text-white/30">•</span>
              <Link href="/media" className="text-white/80 hover:text-[#ffde59] transition-colors duration-200 font-medium">
                MEDIA
              </Link>
              <span className="text-white/30">•</span>
              <Link href="/sustainability" className="text-white/80 hover:text-[#ffde59] transition-colors duration-200 font-medium">
                SUSTAINABILITY
              </Link>
              <span className="text-white/30">•</span>
              <Link href="/contact" className="text-white/80 hover:text-[#ffde59] transition-colors duration-200 font-medium">
                CONTACT US
              </Link>
              <span className="text-white/30">•</span>
              <Link href="/blog" className="text-white/80 hover:text-[#ffde59] transition-colors duration-200 font-medium">
                BLOG
              </Link>
            </nav>
          </div>
        </div>

        {/* Copyright */}
        <div className="relative z-10 border-t border-white/10 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <p className="text-center text-xs sm:text-sm text-white/50">
              © Copyright {new Date().getFullYear()}. All Rights Reserved | <Link href="/privacy" className="hover:text-[#ffde59] transition-colors">Privacy Policy</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
