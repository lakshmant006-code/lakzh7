import React, { useMemo } from "react";

/* 9x9 pixel loader. Modes: scan (column sweep), wave (diagonal), search (random flicker), ripple (from the centre),
   check (cells settle into a check mark). Colours come from the Adapt agent icon's greens. */
const N = 9;
const TONES = ["#2f5d50", "#3f7462", "#5d8a78", "#8fb2a3", "#232323"];
const CHECK = new Set(["1,4", "2,5", "3,6", "4,5", "5,4", "6,3", "7,2", "2,4", "3,5", "4,4", "5,3", "6,2"]);
const hash = (i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

export default function PixelGrid({ size = 72, mode = "wave", label }) {
  const cells = useMemo(
    () =>
      Array.from({ length: N * N }, (_, i) => {
        const x = i % N;
        const y = Math.floor(i / N);
        const d = Math.hypot(x - 4, y - 4);
        const delay = {
          scan: x * 85,
          wave: (x + y) * 55,
          search: Math.floor(hash(i + 3) * 1500),
          ripple: d * 120,
          check: (x + y) * 22,
        }[mode] ?? 0;
        return { key: i, on: CHECK.has(`${x},${y}`), delay, tone: TONES[Math.floor(hash(i) * TONES.length)] };
      }),
    [mode]
  );
  const gap = Math.max(1, Math.round(size / 36));
  return (
    <div
      className={`px-grid px-${mode}`}
      style={{ width: size, height: size, gap }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {cells.map((c) => (
        <i
          key={c.key}
          className={mode === "check" && c.on ? "on" : undefined}
          style={{ animationDelay: `${c.delay}ms`, "--px": c.tone }}
        />
      ))}
    </div>
  );
}
