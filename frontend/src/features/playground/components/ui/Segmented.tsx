"use client";

import type { CSSProperties } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/ToggleGroup";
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
      type="single"
      value={String(value)}
      onValueChange={(nextValue: string) => {
        if (!nextValue) {
          return;
        }
        const next = normalizedOptions.find(
          (option) => String(option.value) === nextValue,
        );
        if (next) {
          onChange(next.value);
        }
      }}
      className="rounded-full p-[3px]"
      style={{
        background: TOKENS.bg.sunken,
        ...style,
      }}
    >
      {normalizedOptions.map((option) => (
        <ToggleGroupItem
          key={String(option.value)}
          value={String(option.value)}
          className="rounded-full border-0 px-3 py-1 text-xs font-medium shadow-none"
          style={
            {
              fontFamily: TOKENS.font.sans,
              fontSize: 12,
              lineHeight: 1.1,
              color: TOKENS.ink.dim,
              backgroundColor: "transparent",
              boxShadow: "none",
              ["--segment-active-bg" as string]: TOKENS.bg.elevated,
              ["--segment-active-text" as string]: TOKENS.ink.body,
              ["--segment-active-shadow" as string]:
                "0 1px 2px rgba(60,60,30,0.08)",
            } as CSSProperties
          }
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
};
