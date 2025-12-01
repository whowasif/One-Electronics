"use client";

import { useEffect, useRef } from "react";

/**
 * Animated magnetic field lines that bend toward the cursor.
 * Place absolutely under the headline.
 */
export default function MagnetLines() {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = ref.current!;
    const lines = Array.from(svg.querySelectorAll("path"));
    const onMove = (e: MouseEvent) => {
      const r = svg.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      lines.forEach((p, idx) => {
        const y = (idx + 1) * (r.height / (lines.length + 1));
        // control points pulled toward cursor
        const cp1x = cx * 0.2;
        const cp2x = r.width - (r.width - cx) * 0.2;
        p.setAttribute("d", `M 0 ${y} C ${cp1x} ${y + (cy - y) * 0.15}, ${cp2x} ${y + (cy - y) * -0.15}, ${r.width} ${y}`);
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <svg ref={ref} className="absolute inset-0 opacity-30" style={{ mixBlendMode: "overlay" }}>
      {[...Array(8)].map((_, i) => (
        <path key={i} d="M0 0 C 100 0, 200 0, 300 0"
          stroke="white" strokeOpacity="0.35" strokeWidth="1.2" fill="none" />
      ))}
    </svg>
  );
}
