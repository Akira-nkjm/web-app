"use client";

import type { CSSProperties } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";
import { cn } from "@/lib/utils";

type SegmentOption<T extends string | number> = T | { value: T; label: string };

interface Props<T extends string | number> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  color?: string;
  style?: CSSProperties;
}

export const Segmented = <T extends string | number>({
  options,
  value,
  onChange,
  style,
}: Props<T>) => {
  const normalizedOptions = options.map((option) =>
    typeof option === "object"
      ? { value: option.value, label: option.label }
      : { value: option, label: option },
  );

  return (
    <ToggleGroup
      value={[String(value)]}
      onValueChange={(nextValues: string[]) => {
        const nextValue = nextValues[nextValues.length - 1];
        if (!nextValue) return;
        const next = normalizedOptions.find(
          (option) => String(option.value) === nextValue,
        );
        if (next) onChange(next.value);
      }}
      className="rounded-full p-[3px] bg-pg-bg-sunken"
      style={style}
    >
      {normalizedOptions.map((option) => {
        const isActive = String(option.value) === String(value);
        return (
          <ToggleGroupItem
            key={String(option.value)}
            value={String(option.value)}
            className={cn(
              "rounded-full border-0 px-3 py-1 text-[12px] font-sans leading-[1.1]",
              isActive
                ? "bg-pg-bg-elevated text-pg-ink-body font-semibold shadow-[0_1px_2px_rgba(60,40,30,0.08)]"
                : "bg-transparent text-pg-ink-dim font-medium",
            )}
          >
            {option.label}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
};
