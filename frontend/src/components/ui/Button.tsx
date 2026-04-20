"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  variant?: "default" | "secondary" | "ghost";
};

export function Button({
  asChild,
  className,
  variant = "default",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center rounded-xl border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave disabled:cursor-not-allowed disabled:opacity-50",
        variant === "default" &&
          "border-signal bg-signal text-white shadow-lg shadow-orange-500/25 hover:bg-orange-500",
        variant === "secondary" &&
          "border-slate-200 bg-white/80 text-ink hover:bg-slate-50",
        variant === "ghost" &&
          "border-transparent bg-transparent text-slate-600 hover:bg-white/70",
        className,
      )}
      {...props}
    />
  );
}
