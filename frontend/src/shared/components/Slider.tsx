"use client";

import type { CSSProperties } from "react";

import { Slider as SharedSlider } from "@/shared/ui/slider";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  color?: string;
  width?: CSSProperties["width"];
}

export const Slider = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (next: number) => next.toString(),
  color,
  width,
}: Props) => {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-1.5" style={{ width }}>
      <div className="flex items-baseline justify-between">
        <span className="font-sans text-[12px] text-pg-ink-dim font-medium">
          {label}
        </span>
        <span className="font-mono text-[11px] text-pg-ink-body">
          {format(value)}
        </span>
      </div>
      <div className="relative flex h-5 items-center">
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 top-2 h-[3px] rounded-full"
          style={{
            width: `${pct}%`,
            background: color ?? "var(--pg-accent-clay)",
          }}
        />
        <SharedSlider
          min={min}
          max={max}
          step={step}
          value={[value]}
          onValueChange={(next) => {
            const first = Array.isArray(next) ? next[0] : next;
            if (typeof first === "number") {
              onChange(first);
            }
          }}
          className="relative z-[1]"
        />
      </div>
    </div>
  );
};
