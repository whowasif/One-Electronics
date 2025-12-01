"use client";

import { useEffect, useState } from "react";

const LINES = [
  "boot: initializing core modules…",
  "bus: /dev/i2c-1 ONLINE",
  "sensor: calibration drift +0.002ms",
  "net: handshaking ▒░▒░▒ ok",
  "gpu: chroma grid shader linked",
  "fs: mounting /opt/one_electronics",
  "done: system ready.",
];

export default function FaultyTerminal() {
  const [idx, setIdx] = useState(0);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setIdx((p) => Math.min(p + 1, LINES.length)), 500);
    const g = setInterval(() => { setGlitch(true); setTimeout(() => setGlitch(false), 120); }, 2500);
    return () => { clearInterval(t); clearInterval(g); };
  }, []);

  return (
    <div className={`rounded-2xl bg-black text-[#16f089] font-mono text-sm p-5 ring-1 ring-white/10 overflow-hidden ${glitch ? "animate-pulse" : ""}`}>
      {LINES.slice(0, idx).map((l, i) => (
        <div key={i} className="whitespace-pre">
          <span className="text-[#888] mr-2">[{String(i).padStart(2, "0")}]</span>{l}
        </div>
      ))}
      {idx < LINES.length && <div className="mt-2 opacity-70">▮</div>}
    </div>
  );
}
