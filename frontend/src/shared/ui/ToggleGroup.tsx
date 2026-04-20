"use client";

import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";

import { cn } from "@/lib/utils";

type ToggleGroupProps = React.ComponentPropsWithoutRef<
  typeof ToggleGroupPrimitive.Root
>;

type ToggleGroupItemProps = React.ComponentPropsWithoutRef<
  typeof ToggleGroupPrimitive.Item
>;

export const ToggleGroup = ({
  className,
  ...props
}: ToggleGroupProps) => {
  return (
    <ToggleGroupPrimitive.Root
      className={cn("inline-flex items-center justify-center gap-1", className)}
      {...props}
    />
  );
};

export const ToggleGroupItem = ({
  className,
  ...props
}: ToggleGroupItemProps) => {
  return (
    <ToggleGroupPrimitive.Item
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-[color:var(--toggle-active-bg,theme(colors.background))] data-[state=on]:text-[color:var(--toggle-active-text,theme(colors.foreground))] data-[state=on]:shadow-[var(--toggle-active-shadow,none)]",
        className,
      )}
      {...props}
    />
  );
};
