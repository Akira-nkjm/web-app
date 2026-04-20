"use client";

import type { CSSProperties } from "react";

import { Slider as SharedSlider } from "@/shared/ui/slider";
import { TOKENS } from "@/features/playground/lib/tokens";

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
  const tint = color ?? TOKENS.accent.clay;
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <span
          style={{
            fontFamily: TOKENS.font.sans,
            fontSize: 12,
            color: TOKENS.ink.dim,
            fontWeight: 500,
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: TOKENS.font.mono,
            fontSize: 11,
            color: TOKENS.ink.body,
          }}
        >
          {format(value)}
        </span>
      </div>
      <div
        style={{
          position: "relative",
          height: 20,
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            top: 8,
            height: 3,
            width: `${pct}%`,
            background: tint,
            borderRadius: TOKENS.radius.pill,
            pointerEvents: "none",
          }}
        />
        <SharedSlider
          min={min}
          max={max}
          step={step}
          value={[value]}
          onValueChange={(next) => {
            const [first] = next;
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
