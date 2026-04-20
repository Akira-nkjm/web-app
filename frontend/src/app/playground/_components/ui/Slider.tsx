"use client";

import type { CSSProperties } from "react";

import { TOKENS } from "@/app/playground/_lib/tokens";

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (next: number) => next.toString(),
  color,
  width,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  color?: string;
  width?: CSSProperties["width"];
}) {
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
          height: 18,
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 8,
            height: 3,
            background: TOKENS.bg.sunken,
            borderRadius: TOKENS.radius.pill,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 8,
            height: 3,
            width: `${pct}%`,
            background: tint,
            borderRadius: TOKENS.radius.pill,
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number.parseFloat(event.target.value))}
          style={{
            WebkitAppearance: "none",
            appearance: "none",
            position: "absolute",
            left: 0,
            right: 0,
            width: "100%",
            height: 18,
            background: "transparent",
            margin: 0,
            padding: 0,
            outline: "none",
          }}
        />
        <style>{`
          input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: ${TOKENS.bg.elevated};
            cursor: pointer;
            border: 1.5px solid ${tint};
            box-shadow: 0 1px 3px rgba(60,60,30,0.12);
          }
          input[type="range"]::-moz-range-thumb {
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: ${TOKENS.bg.elevated};
            cursor: pointer;
            border: 1.5px solid ${tint};
          }
        `}</style>
      </div>
    </div>
  );
}
