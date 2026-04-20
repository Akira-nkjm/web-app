"use client";

import type { CSSProperties, ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";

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
      className="rounded-xl border border-pg-bg-line bg-pg-bg-panel p-0 shadow-pg-sm overflow-hidden backdrop-blur-none"
      style={style}
    >
      {(title ?? subtitle) ? (
        <CardHeader
          className="mb-0"
          style={{ padding: `${padding - 4}px ${padding}px 0` }}
        >
          {title ? (
            <CardDescription className="font-sans text-[11px] tracking-[0.4px] text-pg-ink-faint font-medium uppercase">
              {title}
            </CardDescription>
          ) : null}
          {subtitle ? (
            <CardTitle className="font-serif text-[17px] text-pg-ink-black mt-0.5 font-medium">
              {subtitle}
            </CardTitle>
          ) : null}
        </CardHeader>
      ) : null}
      <CardContent style={{ padding, ...bodyStyle }}>{children}</CardContent>
    </Card>
  );
};
