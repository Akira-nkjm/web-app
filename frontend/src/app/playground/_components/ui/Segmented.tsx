"use client";

import type { CSSProperties } from "react";

import { TOKENS } from "@/app/playground/_lib/tokens";

type SegmentOption<T extends string | number> = T | { value: T; label: string };

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  style,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  color?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        background: TOKENS.bg.sunken,
        borderRadius: TOKENS.radius.pill,
        padding: 3,
        ...style,
      }}
    >
      {options.map((option) => {
        const key = typeof option === "object" ? option.value : option;
        const label = typeof option === "object" ? option.label : option;
        const active = key === value;
        return (
          <button
            key={String(key)}
            onClick={() => onChange(key)}
            style={{
              fontFamily: TOKENS.font.sans,
              fontSize: 12,
              padding: "6px 12px",
              background: active ? TOKENS.bg.elevated : "transparent",
              color: active ? TOKENS.ink.body : TOKENS.ink.dim,
              border: "none",
              borderRadius: TOKENS.radius.pill,
              cursor: "pointer",
              transition: "all 120ms",
              fontWeight: active ? 600 : 500,
              boxShadow: active ? "0 1px 2px rgba(60,60,30,0.08)" : "none",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
