"use client";

import type { ReactNode } from "react";

import { TOKENS, hexToRgb } from "@/features/playground/lib/tokens";

interface WeightMatrixProps {
  W: number[][];
  label: ReactNode;
  cellSize?: number;
}

interface ActivationCurveProps {
  kind: "tanh" | "relu" | "sigmoid";
  width?: number;
  height?: number;
}

export const WeightMatrix = ({
  W,
  label,
  cellSize = 20,
}: WeightMatrixProps) => {
  const rows = W.length;
  const cols = W[0].length;
  let maxWeight = 0;
  for (const row of W) {
    for (const value of row) {
      maxWeight = Math.max(maxWeight, Math.abs(value));
    }
  }
  maxWeight = maxWeight || 1;

  const pos = hexToRgb(TOKENS.sem.posWeight);
  const neg = hexToRgb(TOKENS.sem.negWeight);
  const bg = hexToRgb(TOKENS.bg.plot);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div
        style={{
          fontFamily: TOKENS.font.mono,
          fontSize: 10,
          color: TOKENS.ink.faint,
          letterSpacing: 0.4,
        }}
      >
        {label}{" "}
        <span style={{ color: TOKENS.ink.muted }}>
          {rows}×{cols}
        </span>
      </div>
      <svg
        width={cols * cellSize + 1}
        height={rows * cellSize + 1}
        style={{
          background: TOKENS.bg.plot,
          borderRadius: 4,
          border: `1px solid ${TOKENS.bg.line}`,
        }}
      >
        {W.map((row, i) =>
          row.map((value, j) => {
            const t = value / maxWeight;
            const alpha = Math.min(1, Math.abs(t));
            const source = t >= 0 ? pos : neg;
            const r = source.r * alpha + bg.r * (1 - alpha);
            const g = source.g * alpha + bg.g * (1 - alpha);
            const b = source.b * alpha + bg.b * (1 - alpha);
            return (
              <rect
                key={`${i}-${j}`}
                x={j * cellSize + 0.5}
                y={i * cellSize + 0.5}
                width={cellSize - 1}
                height={cellSize - 1}
                fill={`rgb(${r | 0},${g | 0},${b | 0})`}
              />
            );
          }),
        )}
      </svg>
    </div>
  );
};

export const ActivationCurve = ({
  kind,
  width = 100,
  height = 44,
}: ActivationCurveProps) => {
  const fn =
    {
      tanh: (x: number) => Math.tanh(x),
      relu: (x: number) => Math.max(0, x),
      sigmoid: (x: number) => (1 / (1 + Math.exp(-x))) * 2 - 1,
    }[kind] ?? Math.tanh;

  const points = [];
  for (let i = 0; i < 48; i += 1) {
    const x = -3 + (i / 47) * 6;
    const y = fn(x);
    const px = (i / 47) * width;
    const py = height / 2 - y * (height / 2 - 4);
    points.push(`${px},${py}`);
  }

  return (
    <svg width={width} height={height}>
      <line
        x1={0}
        x2={width}
        y1={height / 2}
        y2={height / 2}
        stroke={TOKENS.bg.lineStrong}
        strokeDasharray="2 3"
      />
      <line
        x1={width / 2}
        x2={width / 2}
        y1={0}
        y2={height}
        stroke={TOKENS.bg.lineStrong}
        strokeDasharray="2 3"
      />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={TOKENS.accent.clay}
        strokeWidth={1.6}
      />
    </svg>
  );
};
