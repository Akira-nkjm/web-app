"use client";

import type { CSSProperties } from "react";

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
  style?: CSSProperties;
}

export const Stat = ({ label, value, unit, color, style }: Props) => {
  return (
    <div className="flex flex-col" style={style}>
      <span className="font-sans text-[11px] tracking-[0.3px] text-pg-ink-faint font-medium">
        {label}
      </span>
      <span
        className="font-serif text-[26px] font-normal leading-[1.1] mt-0.5 text-pg-ink-black"
        style={color ? { color } : undefined}
      >
        {value}
        {unit ? (
          <span className="font-sans text-[12px] text-pg-ink-dim font-normal ml-[3px]">
            {unit}
          </span>
        ) : null}
      </span>
    </div>
  );
};
