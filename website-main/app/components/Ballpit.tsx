"use client";

import { useEffect, useRef } from "react";

export default function Ballpit({ count = 18 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = canvas.width = canvas.offsetWidth;
    let h = canvas.height = canvas.offsetHeight;

    const balls = Array.from({ length: count }).map(() => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 6 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
    }));

    const onResize = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; };
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      balls.forEach(b => {
        const dx = b.x - mx, dy = b.y - my, d2 = dx*dx + dy*dy;
        if (d2 < 120*120) { b.vx += dx / 5000; b.vy += dy / 5000; }
      });
    };

    window.addEventListener("resize", onResize);
    canvas.addEventListener("mousemove", onMove);

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      balls.forEach(b => {
        b.x += b.vx; b.y += b.vy;
        if (b.x < b.r || b.x > w - b.r) b.vx *= -1;
        if (b.y < b.r || b.y > h - b.r) b.vy *= -1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(25,25,25,0.7)";
        ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); canvas.removeEventListener("mousemove", onMove); };
  }, [count]);

  return <canvas ref={ref} className="absolute inset-0 -z-10" />;
}
