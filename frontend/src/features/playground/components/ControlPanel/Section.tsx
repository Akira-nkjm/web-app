"use client";

import type { ReactNode } from "react";

import { TOKENS } from "@/features/playground/lib/tokens";

interface SectionProps {
  label: string;
  right?: ReactNode;
  children: ReactNode;
}

export const Section = ({ label, right, children }: SectionProps) => (
  <div>
    <div
      style={{
        fontSize: 10.5,
        color: TOKENS.ink.faint,
        textTransform: "uppercase",
        marginBottom: 10,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontWeight: 500,
        letterSpacing: 0.5,
      }}
    >
      <span>{label}</span>
      {right}
    </div>
    {children}
  </div>
);

export const SectionDivider = () => (
  <div style={{ height: 1, background: TOKENS.bg.line }} />
);

interface KbdRowProps {
  k: string;
  v: string;
}

export const KbdRow = ({ k, v }: KbdRowProps) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <span
      style={{
        fontFamily: TOKENS.font.mono,
        fontSize: 9,
        background: TOKENS.bg.sunken,
        padding: "1px 5px",
        borderRadius: 3,
        border: `1px solid ${TOKENS.bg.line}`,
        color: TOKENS.ink.body,
      }}
    >
      {k}
    </span>
    <span style={{ color: TOKENS.ink.faint }}>{v}</span>
  </div>
);
