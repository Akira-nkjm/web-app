"use client";

import type { CSSProperties, ReactNode } from "react";

import { TOKENS } from "@/app/playground/_lib/tokens";

export function Panel({
  title,
  subtitle,
  children,
  style,
  padding = 22,
  bodyStyle,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  style?: CSSProperties;
  padding?: number;
  bodyStyle?: CSSProperties;
}) {
  return (
    <div
      style={{
        background: TOKENS.bg.panel,
        border: `1px solid ${TOKENS.bg.line}`,
        borderRadius: 12,
        overflow: "hidden",
        boxShadow: TOKENS.shadow.sm,
        ...style,
      }}
    >
      {(title ?? subtitle) ? (
        <div style={{ padding: `${padding - 4}px ${padding}px 0` }}>
          {title ? (
            <div
              style={{
                fontFamily: TOKENS.font.sans,
                fontSize: 11,
                letterSpacing: 0.4,
                color: TOKENS.ink.faint,
                fontWeight: 500,
                textTransform: "uppercase",
              }}
            >
              {title}
            </div>
          ) : null}
          {subtitle ? (
            <div
              style={{
                fontFamily: TOKENS.font.display,
                fontSize: 17,
                color: TOKENS.ink.black,
                marginTop: 2,
                fontWeight: 500,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      ) : null}
      <div style={{ padding, ...bodyStyle }}>{children}</div>
    </div>
  );
}
