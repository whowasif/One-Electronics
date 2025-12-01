// app/components/Gallery.tsx
"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Lightbox from "./Lightbox";
import Reveal from "./Reveal";

type GItem = { img: string; tag: "Installations" | "PCBs" | "Prototypes" | "Other" };

export default function Gallery({ items }: { items: GItem[] }) {
  const [filter, setFilter] = useState<"All" | GItem["tag"]>("All");
  const [lb, setLb] = useState<number | null>(null);

  const filtered = useMemo(
    () => (filter === "All" ? items : items.filter((i) => i.tag === filter)),
    [filter, items]
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["All", "Installations", "PCBs", "Prototypes", "Other"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-sm border ${filter === f ? "bg-black text-white" : "border-black/15"}`}
            aria-pressed={filter === f}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mt-4 [column-fill:_balance] columns-2 md:columns-3 lg:columns-4 gap-4">
              {filtered.map((g, i) => (
                <Reveal key={`${g.img}-${i}`} className="mb-4 break-inside-avoid rounded-xl overflow-hidden bg-neutral-200 relative">
                  <button onClick={() => setLb(i)} className="block w-full h-full">
                    <Image src={g.img} alt={g.tag} width={600} height={800} className="w-full h-auto object-cover transition-transform duration-300 hover:scale-[1.02]" />
                  </button>
                </Reveal>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {lb !== null && (
        <Lightbox
          items={filtered.map((x) => ({ src: x.img, alt: x.tag }))}
          index={lb}
          onClose={() => setLb(null)}
        />
      )}
    </div>
  );
}
