"use client";

import type { CSSProperties, ReactNode } from "react";

import { TOKENS } from "@/app/playground/_lib/tokens";

export function Badge({
  children,
  color,
  style,
}: {
  children: ReactNode;
  color?: string;
  style?: CSSProperties;
}) {
  const tint = color ?? TOKENS.accent.clay;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: TOKENS.font.mono,
        fontSize: 10,
        letterSpacing: 0.4,
        color: tint,
        border: `1px solid ${tint}40`,
        padding: "3px 8px",
        borderRadius: TOKENS.radius.pill,
        background: `${tint}10`,
        ...style,
      }}
    >
      {children}
    </span>
  );
}
