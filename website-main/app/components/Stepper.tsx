"use client";

type Step = { title: string; desc: string };
export default function Stepper({ steps, current = 1 }: { steps: Step[]; current?: number }) {
  return (
    <ol className="grid md:grid-cols-3 gap-6">
      {steps.map((s, i) => {
        const done = i + 1 < current;
        const active = i + 1 === current;
        return (
          <li key={i} className="rounded-2xl bg-white shadow-sm ring-1 ring-black/5 p-5">
            <div className="flex items-center gap-3">
              <span className={`h-8 w-8 grid place-items-center rounded-full text-sm font-semibold
                ${done ? "bg-green-500 text-white" : active ? "bg-black text-white" : "bg-black/10 text-black"}`}>
                {i + 1}
              </span>
              <h4 className="font-semibold">{s.title}</h4>
            </div>
            <p className="text-sm text-neutral-700 mt-2">{s.desc}</p>
          </li>
        );
      })}
    </ol>
  );
}
