"use client";

import type { CSSProperties, ReactNode } from "react";

import { Badge as SharedBadge } from "@/shared/ui/badge";

interface Props {
  children: ReactNode;
  color?: string;
  style?: CSSProperties;
}

export const Badge = ({ children, color, style }: Props) => {
  const dynamicStyle: CSSProperties = color
    ? { color, borderColor: `${color}40`, background: `${color}10`, ...style }
    : (style ?? {});

  return (
    <SharedBadge
      className="font-mono text-[10px] tracking-[0.04em] text-pg-accent-clay border-[color:color-mix(in_srgb,var(--pg-accent-clay)_25%,transparent)] bg-[color:color-mix(in_srgb,var(--pg-accent-clay)_6%,transparent)]"
      style={color ? dynamicStyle : style}
    >
      {children}
    </SharedBadge>
  );
};
