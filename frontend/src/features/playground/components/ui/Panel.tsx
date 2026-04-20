"use client";

import type { CSSProperties, ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { TOKENS } from "@/features/playground/lib/tokens";

interface Props {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  style?: CSSProperties;
  padding?: number;
  bodyStyle?: CSSProperties;
}

export const Panel = ({
  title,
  subtitle,
  children,
  style,
  padding = 22,
  bodyStyle,
}: Props) => {
  return (
    <Card
      className="rounded-xl border p-0 backdrop-blur-none"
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
        <CardHeader
          className="mb-0"
          style={{ padding: `${padding - 4}px ${padding}px 0` }}
        >
          {title ? (
            <CardDescription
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
            </CardDescription>
          ) : null}
          {subtitle ? (
            <CardTitle
              style={{
                fontFamily: TOKENS.font.display,
                fontSize: 17,
                color: TOKENS.ink.black,
                marginTop: 2,
                fontWeight: 500,
              }}
            >
              {subtitle}
            </CardTitle>
          ) : null}
        </CardHeader>
      ) : null}
      <CardContent style={{ padding, ...bodyStyle }}>{children}</CardContent>
    </Card>
  );
};
