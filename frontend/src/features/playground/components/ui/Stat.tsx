"use client";

import type { CSSProperties } from "react";

import { TOKENS } from "@/features/playground/lib/tokens";

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
  style?: CSSProperties;
}

export const Stat = ({ label, value, unit, color, style }: Props) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", ...style }}>
      <span
        style={{
          fontFamily: TOKENS.font.sans,
          fontSize: 11,
          letterSpacing: 0.3,
          color: TOKENS.ink.faint,
          fontWeight: 500,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: TOKENS.font.display,
          fontSize: 26,
          color: color ?? TOKENS.ink.black,
          fontWeight: 400,
          lineHeight: 1.1,
          marginTop: 2,
        }}
      >
        {value}
        {unit ? (
          <span
            style={{
              fontFamily: TOKENS.font.sans,
              fontSize: 12,
              color: TOKENS.ink.dim,
              marginLeft: 3,
              fontWeight: 400,
            }}
          >
            {unit}
          </span>
        ) : null}
      </span>
    </div>
  );
};
