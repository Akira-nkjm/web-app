"use client";

import type { CSSProperties, ReactNode } from "react";

import { Button as SharedButton } from "@/shared/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  onClick?: () => void;
  variant?: "solid" | "ghost" | "outline";
  color?: string;
  icon?: ReactNode;
  size?: "sm" | "md" | "lg";
  style?: CSSProperties;
}

export const Button = ({
  children,
  onClick,
  variant = "ghost",
  color,
  icon,
  size = "md",
  style,
}: Props) => {
  const sharedVariant =
    variant === "solid" ? "default" : variant === "outline" ? "outline" : "ghost";
  const sharedSize = size === "sm" ? "sm" : size === "lg" ? "lg" : "default";

  // Dynamic color overrides — only applied when `color` prop is set
  const dynamicStyle: CSSProperties =
    color && variant === "solid"
      ? { backgroundColor: color, borderColor: "transparent", ...style }
      : color && variant === "outline"
        ? { color, borderColor: `${color}60`, ...style }
        : (style ?? {});

  return (
    <SharedButton
      onClick={onClick}
      variant={sharedVariant}
      size={sharedSize}
      className={cn(
        "font-medium",
        variant === "solid" &&
          !color &&
          "bg-pg-accent-clay text-pg-ink-white border-transparent shadow-pg-sm hover:bg-pg-accent-clay-deep",
        variant === "ghost" &&
          !color &&
          "bg-pg-bg-elevated text-pg-ink-body border-transparent hover:bg-pg-bg-hover",
        variant === "outline" &&
          !color &&
          "text-pg-accent-clay border-[color:color-mix(in_srgb,var(--pg-accent-clay)_38%,transparent)]",
      )}
      style={color ? dynamicStyle : style}
    >
      {icon}
      {children}
    </SharedButton>
  );
};
