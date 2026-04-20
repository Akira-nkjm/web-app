"use client";

import type { CSSProperties, ReactNode } from "react";

import { Button as SharedButton } from "@/shared/ui/Button";
import { cn } from "@/lib/utils";
import { TOKENS } from "@/features/playground/lib/tokens";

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
  const tint = color ?? TOKENS.accent.clay;
  const sharedVariant =
    variant === "solid"
      ? "default"
      : variant === "outline"
        ? "outline"
        : "ghost";
  const sharedSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : "default";

  const themedStyle: CSSProperties =
    variant === "solid"
      ? {
          backgroundColor: tint,
          color: TOKENS.ink.white,
          borderColor: "transparent",
          ...style,
        }
      : variant === "outline"
        ? {
            color: tint,
            borderColor: `${tint}60`,
            ...style,
          }
        : {
            backgroundColor: TOKENS.bg.elevated,
            color: TOKENS.ink.body,
            borderColor: "transparent",
            ...style,
          };

  return (
    <SharedButton
      onClick={onClick}
      variant={sharedVariant}
      size={sharedSize}
      className={cn(
        "font-medium",
        variant === "solid" && "text-white",
        variant === "ghost" &&
          "bg-[color:var(--playground-panel)] hover:bg-[color:var(--playground-hover)]",
      )}
      style={
        {
          "--playground-panel": TOKENS.bg.elevated,
          "--playground-hover": TOKENS.bg.hover,
          boxShadow: variant === "solid" ? TOKENS.shadow.sm : "none",
          ...themedStyle,
        } as CSSProperties
      }
    >
      {icon}
      {children}
    </SharedButton>
  );
};
