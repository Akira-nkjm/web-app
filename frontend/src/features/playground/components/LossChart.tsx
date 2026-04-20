"use client";

import { useState } from "react";

import { TOKENS, type ScaleName } from "@/features/playground/lib/tokens";

interface Props {
  history: number[];
  accHistory: number[];
  width?: number;
  height?: number;
  scale?: ScaleName;
}

export const LossChart = ({
  history,
  accHistory,
  width = 600,
  height = 140,
  scale = "linear",
}: Props) => {
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 42, r: 50, t: 18, b: 24 };
  const innerWidth = width - pad.l - pad.r;
  const innerHeight = height - pad.t - pad.b;

  if (history.length < 2) {
    return (
      <svg
        width={width}
        height={height}
        style={{ display: "block", maxWidth: "100%" }}
      >
        <text
          x={width / 2}
          y={height / 2}
          textAnchor="middle"
          style={{
            fill: TOKENS.ink.faint,
            fontFamily: TOKENS.font.mono,
            fontSize: 11,
          }}
        >
          press Train to begin
        </text>
      </svg>
    );
  }

  const transform = (value: number) =>
    scale === "log" ? Math.log10(Math.max(1e-5, value)) : value;
  const values = history.map(transform);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const yRange = high - low || 1;
  const toX = (i: number) => pad.l + (i / (history.length - 1)) * innerWidth;
  const toY = (value: number) =>
    pad.t + innerHeight - ((transform(value) - low) / yRange) * innerHeight;

  const points = history.map((value, i) => `${toX(i)},${toY(value)}`);
  const accuracyPoints =
    accHistory.length === history.length
      ? accHistory.map(
          (value, i) =>
            `${toX(i)},${pad.t + innerHeight - value * innerHeight}`,
        )
      : null;

  const gridLines = [];
  for (let i = 0; i <= 4; i += 1) {
    const y = pad.t + (i / 4) * innerHeight;
    const label =
      scale === "log"
        ? Math.pow(10, high - (i / 4) * yRange).toFixed(3)
        : (high - (i / 4) * yRange).toFixed(3);
    gridLines.push({ y, label });
  }

  return (
    <svg
      width={width}
      height={height}
      style={{ display: "block", maxWidth: "100%" }}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const index = Math.max(
          0,
          Math.min(
            history.length - 1,
            Math.round(((x - pad.l) / innerWidth) * (history.length - 1)),
          ),
        );
        setHover(index);
      }}
      onMouseLeave={() => setHover(null)}
    >
      {gridLines.map((line, index) => (
        <g key={index}>
          <line
            x1={pad.l}
            x2={pad.l + innerWidth}
            y1={line.y}
            y2={line.y}
            stroke={TOKENS.bg.lineStrong}
            strokeDasharray="2 4"
            opacity={0.5}
          />
          <text
            x={pad.l - 6}
            y={line.y + 3}
            textAnchor="end"
            style={{
              fill: TOKENS.ink.faint,
              fontFamily: TOKENS.font.mono,
              fontSize: 9,
            }}
          >
            {line.label}
          </text>
        </g>
      ))}

      <text
        x={pad.l}
        y={pad.t - 6}
        style={{
          fill: TOKENS.ink.faint,
          fontFamily: TOKENS.font.sans,
          fontSize: 10,
          letterSpacing: 0.3,
        }}
      >
        LOSS ({scale})
      </text>
      {accuracyPoints ? (
        <text
          x={pad.l + innerWidth + 42}
          y={pad.t - 6}
          textAnchor="end"
          style={{
            fill: TOKENS.accent.sage,
            fontFamily: TOKENS.font.sans,
            fontSize: 10,
            letterSpacing: 0.3,
          }}
        >
          ACCURACY
        </text>
      ) : null}
      <text
        x={pad.l + innerWidth}
        y={height - 6}
        textAnchor="end"
        style={{
          fill: TOKENS.ink.faint,
          fontFamily: TOKENS.font.mono,
          fontSize: 10,
        }}
      >
        epoch {history.length}
      </text>

      {accuracyPoints ? (
        <polyline
          points={accuracyPoints.join(" ")}
          fill="none"
          stroke={TOKENS.accent.sage}
          strokeWidth={1.3}
          opacity={0.7}
          strokeDasharray="3 3"
        />
      ) : null}
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={TOKENS.sem.loss}
        strokeWidth={1.8}
      />

      {hover !== null ? (
        <g>
          <line
            x1={toX(hover)}
            x2={toX(hover)}
            y1={pad.t}
            y2={pad.t + innerHeight}
            stroke={TOKENS.ink.body}
            strokeWidth={0.6}
            opacity={0.4}
          />
          <circle
            cx={toX(hover)}
            cy={toY(history[hover])}
            r={3.5}
            fill={TOKENS.sem.loss}
            stroke={TOKENS.bg.elevated}
            strokeWidth={1.5}
          />
          <g transform={`translate(${toX(hover) + 8}, ${pad.t + 4})`}>
            <rect
              x={0}
              y={0}
              width={96}
              height={accuracyPoints ? 46 : 30}
              fill={TOKENS.bg.elevated}
              stroke={TOKENS.bg.lineStrong}
              rx={4}
            />
            <text
              x={6}
              y={12}
              style={{
                fill: TOKENS.ink.dim,
                fontFamily: TOKENS.font.mono,
                fontSize: 9,
              }}
            >
              epoch {hover + 1}
            </text>
            <text
              x={6}
              y={24}
              style={{
                fill: TOKENS.sem.loss,
                fontFamily: TOKENS.font.mono,
                fontSize: 10,
                fontWeight: 600,
              }}
            >
              L = {history[hover].toFixed(4)}
            </text>
            {accuracyPoints ? (
              <text
                x={6}
                y={38}
                style={{
                  fill: TOKENS.accent.sage,
                  fontFamily: TOKENS.font.mono,
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                acc = {(accHistory[hover] * 100).toFixed(1)}%
              </text>
            ) : null}
          </g>
        </g>
      ) : null}
    </svg>
  );
};
