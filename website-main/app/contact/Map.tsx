"use client";

import { useEffect, useRef } from "react";

interface Props {
  lat: number;
  lng: number;
}

export default function DynamicMap({ lat, lng }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    // Simple Google Maps embed fallback without external libs
    const src = `https://www.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
    const iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.width = "100%";
    iframe.height = "360";
    iframe.style.border = "0";
    iframe.loading = "lazy";
    ref.current.innerHTML = "";
    ref.current.appendChild(iframe);
  }, [lat, lng]);

  return <div ref={ref} className="w-full rounded-xl overflow-hidden bg-neutral-100" />;
}
