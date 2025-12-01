"use client";

export default function ChromaGrid({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 -z-10 ${className}`}>
      {/* dot grid */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(#00000018 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      {/* chroma wash */}
      <div
        className="absolute inset-0 mix-blend-overlay"
        style={{
          background:
            "radial-gradient(40% 60% at 20% 30%, #60a5fa20, transparent 60%), radial-gradient(35% 50% at 80% 70%, #f59e0b20, transparent 60%)",
        }}
      />
    </div>
  );
}
