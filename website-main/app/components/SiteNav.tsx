// app/components/SiteNav.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import CartSidebar from "./CartSidebar";
import CheckoutModal from "./CheckoutModal";
import Reveal from "./Reveal";
import { useContactInfo } from "../hooks/useContactInfo";

const Icon = {
  Burger: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M3 6h18v2H3zM3 11h18v2H3zM3 16h18v2H3z" />
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M21.7 20.3l-4.4-4.4A8 8 0 1018 16.3l4.4 4.4-1.7 1.7zM10 16a6 6 0 110-12 6 6 0 010 12z" />
    </svg>
  ),
  Cart: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M7 18a2 2 0 102 2 2 2 0 00-2-2zm8 0a2 2 0 102 2 2 2 0 00-2-2zM6.2 6l.3 2H20l-1.6 8H8.1L7 9H4V6z" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M12 2a5 5 0 100 10 5 5 0 000-10zm0 12c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z" />
    </svg>
  ),
  IG: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm5 5a5 5 0 100 10 5 5 0 000-10zm6-1a1 1 0 110 2 1 1 0 010-2z"/>
    </svg>
  ),
  FB: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M13 22v-8h3l.5-4H13V7.5A1.5 1.5 0 0114.5 6H17V3h-2.5A4.5 4.5 0 0010 7.5V10H7v4h3v8h3z"/>
    </svg>
  ),
  YT: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M23 7.5a4 4 0 00-2.8-2.8C18.6 4.2 12 4.2 12 4.2s-6.6 0-8.2.5A4 4 0 001 7.5V12a41 41 0 000 4.5 4 4 0 002.8 2.8c1.6.5 8.2.5 8.2.5s6.6 0 8.2-.5A4 4 0 0023 16.5V12c0-1.2 0-2.3 0-4.5zM9.8 15.5v-7l6 3.5-6 3.5z"/>
    </svg>
  ),
  LI: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M4.98 3.5A2.5 2.5 0 107.5 6 2.5 2.5 0 004.98 3.5zM4 8h3v12H4zm7 0h2.9v1.7h.1a3.2 3.2 0 012.9-1.6c3.1 0 3.7 2 3.7 4.6V20h-3v-5c0-1.2 0-2.7-1.7-2.7s-2 1.3-2 2.6V20h-3z"/>
    </svg>
  ),
  WA: () => (
    <svg viewBox="0 0 24 24" className="fill-current w-7 h-7" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-5.031 1.378c-3.055 2.289-4.909 5.783-4.909 9.541 0 1.052.215 2.074.645 3.064L1.7 23.618l3.383-1.118c.928.519 1.969.757 3.029.757 5.348 0 9.703-4.354 9.703-9.701 0-2.593-.994-5.03-2.801-6.864-1.808-1.835-4.208-2.835-6.835-2.835z"/>
    </svg>
  ),
};

function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      (document.querySelector("[data-first-focus]") as HTMLElement | null)?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, [open]);

  const { contactInfo } = useContactInfo();

  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onClose]);

  // Some parsers have trouble with JSX member expressions like <motion.aside>.
  // Use a local alias to ensure compatibility across toolchains.
  const MotionAside = (motion as any).aside as any;

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/our-story", label: "Our Story" },
    { href: "/products", label: "Products" },
    { href: "/become-a-dealer", label: "Become a Dealer" },
    { href: "/business-corporate", label: "Business & Corporate" },
    { href: "/sustainability", label: "Sustainability" },
    { href: "/media", label: "Media" },
    { href: "/blog", label: "Blog" },
    { href: "/career", label: "Career" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <MotionAside
      ref={drawerRef as any}
      initial={{ x: '-100%', opacity: 0 }}
      animate={{ x: open ? 0 : '-100%', opacity: open ? 1 : 0 }}
      transition={{ type: "tween", duration: 0.25 }}
      className="fixed inset-y-0 left-0 z-[60] w-[80vw] max-w-sm bg-neutral-900/95 text-white flex flex-col overflow-hidden"
      style={{ pointerEvents: open ? "auto" : "none" }}
      inert={!open ? "" : undefined}
    >
      <button data-first-focus onClick={onClose} aria-label="Close menu" className="flex-shrink-0 mb-6 h-9 w-9 grid place-items-center rounded-md bg-white/10 mx-6 mt-6">✕</button>
      
      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-6">
        <nav className="space-y-5 text-base pb-8">
          {navItems.map((i) => (
            <Link key={i.href} href={i.href} className="block hover:text-[#ffde59] transition-colors">{i.label}</Link>
          ))}
        </nav>
      </div>

      {/* On small screens, show social icons inside the drawer as a vertical list - sticky at bottom */}
      <div className="flex-shrink-0 mt-auto border-t border-white/10 pt-6 px-6 pb-6 lg:hidden">
        <div className="flex flex-col gap-4">
          {contactInfo?.insta && (
            <a href={contactInfo.insta} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex items-center gap-3 text-white hover:text-[#E1306C]">
              <Icon.IG />
              <span className="text-sm">Instagram</span>
            </a>
          )}
          {contactInfo?.fb && (
            <a href={contactInfo.fb} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex items-center gap-3 text-white hover:text-[#1877F2]">
              <Icon.FB />
              <span className="text-sm">Facebook</span>
            </a>
          )}
          {contactInfo?.youtube && (
            <a href={contactInfo.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex items-center gap-3 text-white hover:text-[#FF0000]">
              <Icon.YT />
              <span className="text-sm">YouTube</span>
            </a>
          )}
          {contactInfo?.linkedin && (
            <a href={contactInfo.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="flex items-center gap-3 text-white hover:text-[#0A66C2]">
              <Icon.LI />
              <span className="text-sm">LinkedIn</span>
            </a>
          )}
          {contactInfo?.whatsapp && (
            <a href={contactInfo.whatsapp.startsWith('http') ? contactInfo.whatsapp : `https://wa.me/${contactInfo.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex items-center gap-3 text-white hover:text-[#25D366]">
              <Icon.WA />
              <span className="text-sm">WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </MotionAside>
  );
}

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { contactInfo } = useContactInfo();

  const handleCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  return (
    <>
      {/* Overlay nav INSIDE hero */}
      <div className="absolute top-0 inset-x-0 z-50 pointer-events-none">
        <div className="w-full px-3 sm:px-5 md:px-8 py-3 flex items-center justify-between">
          {/* LEFT: burger (mobile) + socials (desktop) */}
          <Reveal>
            <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto">
              {/* show hamburger on all screen sizes */}
              <button onClick={() => setOpen(true)} aria-label="Open menu" className="h-9 w-9 sm:h-10 sm:w-10 grid place-items-center flex-shrink-0"><Icon.Burger /></button>

              {/* show socials inline only on large and up; hide on smaller screens */}
              <div className="hidden lg:flex items-center gap-3 pl-1">
                {contactInfo?.insta && (
                  <a href={contactInfo.insta} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-black opacity-90 hover:opacity-100 transition-colors duration-150 hover:text-[#E1306C]">
                    <Icon.IG />
                  </a>
                )}
                {contactInfo?.fb && (
                  <a href={contactInfo.fb} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-black opacity-90 hover:opacity-100 transition-colors duration-150 hover:text-[#1877F2]">
                    <Icon.FB />
                  </a>
                )}
                {contactInfo?.youtube && (
                  <a href={contactInfo.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="text-black opacity-90 hover:opacity-100 transition-colors duration-150 hover:text-[#FF0000]">
                    <Icon.YT />
                  </a>
                )}
                {contactInfo?.linkedin && (
                  <a href={contactInfo.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-black opacity-90 hover:opacity-100 transition-colors duration-150 hover:text-[#0A66C2]">
                    <Icon.LI />
                  </a>
                )}
                {contactInfo?.whatsapp && (
                  <a href={contactInfo.whatsapp.startsWith('http') ? contactInfo.whatsapp : `https://wa.me/${contactInfo.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="text-black opacity-90 hover:opacity-100 transition-colors duration-150 hover:text-[#25D366]">
                    <Icon.WA />
                  </a>
                )}
              </div>
            </div>
          </Reveal>

          {/* CENTER: logo */}
          <Reveal>
            <Link href="/" className="pointer-events-auto flex-shrink" aria-label="Home">
              <Image
                src="/header logo.png"
                alt="One Electronics Logo"
                width={300}
                height={90}
                className="h-12 sm:h-16 md:h-20 w-auto"
                priority
              />
            </Link>
          </Reveal>

          {/* RIGHT: search + profile + cart */}
          <Reveal>
            <div className="flex items-center gap-1 sm:gap-2 pointer-events-auto">
              <Link
                href="/account/orders"
                aria-label="My orders"
                className="h-9 w-9 sm:h-10 sm:w-10 grid place-items-center opacity-90 hover:opacity-100 flex-shrink-0"
              >
                <Icon.User />
              </Link>
              <button onClick={() => setCartOpen(true)} aria-label="Cart" className="h-9 w-9 sm:h-10 sm:w-10 grid place-items-center opacity-90 hover:opacity-100 flex-shrink-0"><Icon.Cart /></button>
            </div>
          </Reveal>
        </div>
      </div>

      <Drawer open={open} onClose={() => setOpen(false)} />
      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={handleCheckout} />
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </>
  );
}
