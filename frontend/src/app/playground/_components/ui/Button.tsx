"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

import { TOKENS } from "@/app/playground/_lib/tokens";

export function Button({
  children,
  onClick,
  variant = "ghost",
  color,
  icon,
  size = "md",
  style,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "solid" | "ghost" | "outline";
  color?: string;
  icon?: ReactNode;
  size?: "sm" | "md" | "lg";
  style?: CSSProperties;
}) {
  const [hover, setHover] = useState(false);
  const tint = color ?? TOKENS.accent.clay;
  const sizes = {
    sm: { px: 11, py: 6, fs: 12 },
    md: { px: 14, py: 9, fs: 13 },
    lg: { px: 18, py: 11, fs: 14 },
  }[size];

  let background = TOKENS.bg.elevated;
  let foreground = TOKENS.ink.body;
  let border = TOKENS.bg.lineStrong;

  if (variant === "solid") {
    background = hover ? TOKENS.accent.clayDeep : tint;
    foreground = TOKENS.ink.white;
    border = "transparent";
  } else if (variant === "ghost") {
    background = hover ? TOKENS.bg.hover : TOKENS.bg.elevated;
  } else {
    background = hover ? `${tint}14` : "transparent";
    foreground = tint;
    border = `${tint}60`;
  }

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        fontFamily: TOKENS.font.sans,
        fontSize: sizes.fs,
        fontWeight: 500,
        padding: `${sizes.py}px ${sizes.px}px`,
        background,
        color: foreground,
        border: variant === "solid" ? "none" : `1px solid ${border}`,
        borderRadius: 8,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        transition: "background 120ms, transform 60ms",
        boxShadow: variant === "solid" ? TOKENS.shadow.sm : "none",
        ...style,
      }}
    >
      {icon}
      {children}
    </button>
  );
}
