// app/components/Toast.tsx
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function Toast({ message, onDone, timeout = 2200 }: { message: string; onDone: () => void; timeout?: number }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const t = setTimeout(onDone, timeout);
    return () => clearTimeout(t);
  }, [onDone, timeout]);
  if (!mounted) return null;
  return createPortal(
    <div className="fixed bottom-6 right-6 z-[70]">
      <div className="rounded-xl bg-black text-white px-4 py-2 shadow-lg ring-1 ring-white/10">{message}</div>
    </div>,
    document.body
  );
}
