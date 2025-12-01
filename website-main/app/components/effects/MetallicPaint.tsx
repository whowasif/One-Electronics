"use client";

import { motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";

/**
 * Iridescent "metallic paint" overlay that follows the cursor.
 * Place it INSIDE your hero section (absolute, top:0, left:0)
 */
export default function MetallicPaint() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mx.set(e.clientX);
      my.set(e.clientY);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  const x = useTransform(mx, (v) => `calc(${v}px - 40vmin)`);
  const y = useTransform(my, (v) => `calc(${v}px - 40vmin)`);

  return (
    <>
      {/* subtle pearlescent film */}
      <div className="absolute inset-0 pointer-events-none"
           style={{ background: "conic-gradient(from 180deg at 50% 50%, #ffffff10, #ffde590f, #00ffff0f, #ff00ff10, #ffffff10)" }} />
      {/* hotspot that follows the cursor */}
      <motion.div
        className="pointer-events-none absolute h-[80vmin] w-[80vmin] rounded-full blur-3xl mix-blend-soft-light"
        style={{
          left: x, top: y,
          background: "radial-gradient(40% 40% at 50% 50%, #ffffff80, #ffd70040, #00ffff30, #0000 80%)"
        }}
      />
    </>
  );
}
