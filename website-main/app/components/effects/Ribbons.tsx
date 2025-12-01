// app/components/effects/Ribbons.tsx
"use client";

/** Subtle 1px gradient divider (no fat bands) */
export default function Ribbons() {
  return (
    <div className="relative">
      <div
        className="h-px w-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(0,0,0,.12), transparent)",
        }}
      />
    </div>
  );
}
