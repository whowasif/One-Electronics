"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useContactInfo } from "../hooks/useContactInfo";
import { parsePhones } from "@/lib/types";

function formatWhatsAppNumber(raw?: string): string | null {
  if (!raw) return null;
  // Strip non-digits; WhatsApp expects country code without +
  const digits = raw.replace(/\D/g, "");
  return digits.length > 5 ? digits : null;
}

export default function WhatsappChat() {
  const { contactInfo } = useContactInfo();

  const waNumber = useMemo(() => {
    const phones = contactInfo ? parsePhones(contactInfo.phones) : [];
    const primary = phones[0];
    return formatWhatsAppNumber(primary);
  }, [contactInfo]);

  if (!waNumber) return null;

  const message = encodeURIComponent("Hi! I would like to know more about your products.");
  const href = `https://wa.me/${waNumber}?text=${message}`;

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-[60]">
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-center sm:justify-start gap-0 sm:gap-2 rounded-full bg-[#25D366] text-white shadow-lg shadow-green-500/40 p-3 sm:px-3 sm:py-2 sm:pr-4 hover:translate-y-[-2px] transition-all duration-200"
        aria-label="Chat on WhatsApp"
      >
        <span className="inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white/15">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 32 32"
            className="h-5 w-5 sm:h-4 sm:w-4"
            aria-hidden
          >
            <path
              fill="#E6FFED"
              d="M26.1 5.9A12.93 12.93 0 0 0 16 .7C8.7.7 2.8 6.6 2.8 13.9c0 2.3.6 4.5 1.8 6.6L2 31.3l10.9-2.5c1.9 1 4.1 1.6 6.3 1.6 7.3 0 13.2-5.9 13.2-13.2 0-3.5-1.4-6.8-4-9.3Z"
            />
            <path
              fill="#25D366"
              d="M28.1 16c0 6.7-5.4 12.1-12.1 12.1-2.2 0-4.3-.6-6.1-1.6l-.4-.2-6.5 1.5 1.4-6.3-.3-.5A12.13 12.13 0 0 1 3.9 16C3.9 9.3 9.3 3.9 16 3.9S28.1 9.3 28.1 16Z"
            />
            <path
              fill="#E6FFED"
              d="m13.3 9.8-.6-.1c-.2-.1-.5-.1-.7.1-.2.1-.7.6-.7 1.4s.7 1.6.8 1.7c.1.1 1.4 2.3 3.4 3.2 1.7.8 2 .7 2.3.6.4-.1 1.1-.4 1.2-.9.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.5-.3-.2-.1-1.1-.5-1.3-.6-.2-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.1.1-.3.2-.5.1-.2-.1-.9-.3-1.7-1a6.13 6.13 0 0 1-1.1-1.4c-.1-.1 0-.3.1-.4.1-.1.2-.2.3-.4.1-.1.1-.2.2-.3.1-.1.1-.2.1-.3 0-.1 0-.2-.1-.3-.1-.1-.6-1.4-.8-2Z"
            />
          </svg>
        </span>
        <div className="hidden sm:flex flex-col leading-tight">
          <span className="text-xs font-semibold">WhatsApp</span>
          <span className="text-[11px] text-white/90 group-hover:text-white">Chat with us</span>
        </div>
      </Link>
    </div>
  );
}
