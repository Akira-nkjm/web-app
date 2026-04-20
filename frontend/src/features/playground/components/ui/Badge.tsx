"use client";

import type { CSSProperties, ReactNode } from "react";

import { Badge as SharedBadge } from "@/shared/ui/Badge";
import { TOKENS } from "@/features/playground/lib/tokens";

interface Props {
  children: ReactNode;
  color?: string;
  style?: CSSProperties;
}

export const Badge = ({ children, color, style }: Props) => {
  const tint = color ?? TOKENS.accent.clay;

  return (
    <SharedBadge
      className="tracking-[0.04em]"
      style={{
        color: tint,
        border: `1px solid ${tint}40`,
        background: `${tint}10`,
        fontFamily: TOKENS.font.mono,
        fontSize: 10,
        ...style,
      }}
    >
      {children}
    </SharedBadge>
  );
};
