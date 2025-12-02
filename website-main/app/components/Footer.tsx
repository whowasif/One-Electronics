"use client";

import Image from "next/image";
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
    <section id="footer" className="bg-[#191919] text-white min-h-[100vh] grid place-items-center">
      <div className="relative w-full">
        <Ballpit />
        <footer className="relative z-10 max-w-7xl mx-auto w-full px-6 py-24 grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Reveal>
              <h4 className={`text-3xl md:text-4xl font-semibold text-[#ffde59] ${fraunces.className}`}>
                Let's build something iconic.
              </h4>
            </Reveal>
            <Reveal>
              <p className="text-white/70 mt-2 max-w-prose">
                Tell us about your project and timelines—we'll get back within 24 hours.
              </p>
            </Reveal>
            <div className="mt-6 flex items-center gap-3">
              <a 
                href={`mailto:${primaryEmail}`} 
                className="inline-flex items-center rounded-full border border-white bg-white text-[#191919] px-4 py-1.5 hover:bg-[#ffde59] hover:text-black transition-colors"
              >
                Mail us
              </a>
              <a 
                href="#top" 
                className="inline-flex items-center rounded-full border border-white bg-white text-[#191919] px-4 py-1.5 hover:bg-[#ffde59] hover:text-black transition-colors"
              >
                Back to top
              </a>
            </div>
            <div className="mt-6">
              <Image
                src="/qr code.jpg"
                alt="One Electronics QR Code"
                width={140}
                height={140}
                className="w-28 h-28 md:w-32 md:h-32 object-contain"
              />
            </div>
          </div>
          
          <div>
            <Reveal>
              <h5 className="font-medium tracking-wide text-[#ffde59]">Head Quarter</h5>
            </Reveal>
            <Reveal>
              <p className="mt-2 text-white/70 whitespace-pre-line">
                {contactInfo?.head_quarter || "123 Maker Street\nDhaka 1205, Bangladesh"}
              </p>
            </Reveal>
            <div className="mt-4 space-y-1 text-sm">
              {emails.map((email, idx) => (
                <p key={idx}>
                  <span className="font-semibold text-[#ffde59]">Email:</span>{" "}
                  <a 
                    href={`mailto:${email}`} 
                    className="underline decoration-[#ffde59]/50 underline-offset-4 hover:text-[#ffde59]"
                  >
                    {email}
                  </a>
                </p>
              ))}
              {phones.map((phone, idx) => (
                <p key={idx}>
                  <span className="font-semibold text-[#ffde59]">Phone:</span>{" "}
                  <a 
                    href={`tel:${phone.replace(/\s/g, '')}`} 
                    className="underline decoration-[#ffde59]/50 underline-offset-4 hover:text-[#ffde59]"
                  >
                    {phone}
                  </a>
                </p>
              ))}
            </div>
          </div>
          
          <div>
            <Reveal>
              <h5 className="font-medium tracking-wide text-[#ffde59]">Factory</h5>
            </Reveal>
            <Reveal>
              <p className="mt-2 text-white/70 whitespace-pre-line">
                {contactInfo?.factory || "Plot A-17, Industrial Zone\nGazipur, Bangladesh"}
              </p>
            </Reveal>
            <div className="mt-4">
              <a href="tel:09611677820">
                <Image
                  src="/hotline.png"
                  alt="Hotline 09611677820"
                  width={260}
                  height={120}
                  className="w-full max-w-xs md:max-w-sm object-contain cursor-pointer"
                />
              </a>
            </div>
          </div>
        </footer>

        <div className="relative z-10 flex justify-center pb-10 px-6">
          <Image
            src="/footer pic.png"
            alt="One Group One Electronics"
            width={480}
            height={140}
            className="w-full max-w-lg object-contain"
          />
        </div>
      </div>
    </section>
  );
}

