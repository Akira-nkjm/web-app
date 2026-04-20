"use client";

import type { CSSProperties } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";
import { TOKENS } from "@/features/playground/lib/tokens";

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
      className="rounded-full p-[3px]"
      style={{
        background: TOKENS.bg.sunken,
        ...style,
      }}
    >
      {normalizedOptions.map((option) => {
        const isActive = String(option.value) === String(value);
        return (
          <ToggleGroupItem
            key={String(option.value)}
            value={String(option.value)}
            className="rounded-full border-0 px-3 py-1 text-[12px] font-medium"
            style={{
              fontFamily: TOKENS.font.sans,
              lineHeight: 1.1,
              color: isActive ? TOKENS.ink.body : TOKENS.ink.dim,
              fontWeight: isActive ? 600 : 500,
              backgroundColor: isActive ? TOKENS.bg.elevated : "transparent",
              boxShadow: isActive
                ? "0 1px 2px rgba(60,40,30,0.08)"
                : "none",
            }}
          >
            {option.label}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
};
