"use client";

import { useEffect, useRef, useState } from "react";

import type { Dataset, NeuralNet } from "@/features/playground/lib/nn";
import { TOKENS, hexToRgb } from "@/features/playground/lib/tokens";

interface Props {
  net: NeuralNet | null;
  dataset: Dataset;
  width?: number;
  height?: number;
  resolution?: number;
  showPoints?: boolean;
  version: number;
  showContours?: boolean;
  onProbe: (point: [number, number] | null) => void;
  onAddPoint?: (point: [number, number], cls: 1 | -1) => void;
  addClass?: 1 | -1;
}

export const DecisionBoundary = ({
  net,
  dataset,
  width = 340,
  height = 340,
  resolution = 64,
  showPoints = true,
  version,
  showContours = true,
  onProbe,
  onAddPoint,
  addClass = 1,
}: Props) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!net || !canvasRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const small = document.createElement("canvas");
    small.width = resolution;
    small.height = resolution;
    const smallContext = small.getContext("2d");
    if (!smallContext) {
      return;
    }

    const image = smallContext.createImageData(resolution, resolution);
    const pos = hexToRgb(TOKENS.sem.posWeight);
    const neg = hexToRgb(TOKENS.sem.negWeight);
    const bg = hexToRgb(TOKENS.bg.plot);
    const field: number[][] = new Array(resolution);

    for (let j = 0; j < resolution; j += 1) {
      field[j] = new Array(resolution);
      for (let i = 0; i < resolution; i += 1) {
        const x = (i / (resolution - 1)) * 2 - 1;
        const y = 1 - (j / (resolution - 1)) * 2;
        const prediction = net.predict([x, y])[0];
        field[j][i] = prediction;
        const t = Math.max(-1, Math.min(1, prediction));
        let r;
        let g;
        let b;
        if (t >= 0) {
          const alpha = t * 0.42;
          r = pos.r * alpha + bg.r * (1 - alpha);
          g = pos.g * alpha + bg.g * (1 - alpha);
          b = pos.b * alpha + bg.b * (1 - alpha);
        } else {
          const alpha = -t * 0.42;
          r = neg.r * alpha + bg.r * (1 - alpha);
          g = neg.g * alpha + bg.g * (1 - alpha);
          b = neg.b * alpha + bg.b * (1 - alpha);
        }
        const offset = (j * resolution + i) * 4;
        image.data[offset] = r;
        image.data[offset + 1] = g;
        image.data[offset + 2] = b;
        image.data[offset + 3] = 255;
      }
    }

    smallContext.putImageData(image, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(small, 0, 0, width, height);

    if (showContours) {
      const levels = [
        { v: 0, color: "rgba(40,40,20,0.55)", strokeWidth: 1.6 },
        { v: 0.5, color: `${TOKENS.sem.posWeight}80`, strokeWidth: 1 },
        { v: -0.5, color: `${TOKENS.sem.negWeight}80`, strokeWidth: 1 },
      ];
      const cellWidth = width / (resolution - 1);
      const cellHeight = height / (resolution - 1);

      for (const level of levels) {
        ctx.beginPath();
        ctx.lineWidth = level.strokeWidth;
        ctx.strokeStyle = level.color;
        for (let j = 0; j < resolution - 1; j += 1) {
          for (let i = 0; i < resolution - 1; i += 1) {
            const v00 = field[j][i] - level.v;
            const v10 = field[j][i + 1] - level.v;
            const v01 = field[j + 1][i] - level.v;
            const v11 = field[j + 1][i + 1] - level.v;
            const crosses = (a: number, b: number) => a > 0 !== b > 0;
            const px = (x: number) => x * cellWidth;
            const py = (y: number) => y * cellHeight;
            const top = crosses(v00, v10) ? v00 / (v00 - v10) : null;
            const right = crosses(v10, v11) ? v10 / (v10 - v11) : null;
            const bottom = crosses(v01, v11) ? v01 / (v01 - v11) : null;
            const left = crosses(v00, v01) ? v00 / (v00 - v01) : null;
            const points: [number, number][] = [];
            if (top !== null) {
              points.push([px(i + top), py(j)]);
            }
            if (right !== null) {
              points.push([px(i + 1), py(j + right)]);
            }
            if (bottom !== null) {
              points.push([px(i + bottom), py(j + 1)]);
            }
            if (left !== null) {
              points.push([px(i), py(j + left)]);
            }
            if (points.length >= 2) {
              ctx.moveTo(points[0][0], points[0][1]);
              ctx.lineTo(points[1][0], points[1][1]);
              if (points.length === 4) {
                ctx.moveTo(points[2][0], points[2][1]);
                ctx.lineTo(points[3][0], points[3][1]);
              }
            }
          }
        }
        ctx.stroke();
      }
    }

    if (showPoints) {
      for (let index = 0; index < dataset.X.length; index += 1) {
        const [x, y] = dataset.X[index];
        const target = dataset.Y[index][0];
        const px = ((x + 1) / 2) * width;
        const py = ((1 - y) / 2) * height;
        const prediction = net.predict([x, y])[0];
        const correct = prediction >= 0 === target >= 0;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fillStyle =
          target >= 0 ? TOKENS.sem.posWeight : TOKENS.sem.negWeight;
        ctx.fill();
        ctx.strokeStyle = correct ? TOKENS.bg.panel : TOKENS.accent.clay;
        ctx.lineWidth = correct ? 1.4 : 2;
        ctx.stroke();
      }
    }
  }, [
    dataset,
    height,
    net,
    resolution,
    showContours,
    showPoints,
    version,
    width,
  ]);

  const prediction = hover && net ? net.predict([hover.x, hover.y])[0] : null;

  return (
    <div style={{ position: "relative", width, height, maxWidth: "100%" }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{
          display: "block",
          width: "100%",
          height: "auto",
          borderRadius: 10,
          background: TOKENS.bg.plot,
          border: `1px solid ${TOKENS.bg.line}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          cursor: onAddPoint ? "crosshair" : "default",
        }}
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          const y = 1 - ((event.clientY - rect.top) / rect.height) * 2;
          const point: [number, number] = [x, y];
          setHover({ x, y });
          onProbe(point);
        }}
        onMouseLeave={() => {
          setHover(null);
          onProbe(null);
        }}
        onClick={(event) => {
          if (!onAddPoint) {
            return;
          }
          const rect = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          const y = 1 - ((event.clientY - rect.top) / rect.height) * 2;
          onAddPoint([x, y], addClass);
        }}
      />
      {hover ? (
        <svg
          width={width}
          height={height}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <line
            x1={((hover.x + 1) / 2) * width}
            x2={((hover.x + 1) / 2) * width}
            y1={0}
            y2={height}
            stroke={TOKENS.ink.black}
            strokeWidth={0.6}
            strokeDasharray="2 3"
            opacity={0.35}
          />
          <line
            y1={((1 - hover.y) / 2) * height}
            y2={((1 - hover.y) / 2) * height}
            x1={0}
            x2={width}
            stroke={TOKENS.ink.black}
            strokeWidth={0.6}
            strokeDasharray="2 3"
            opacity={0.35}
          />
          <circle
            cx={((hover.x + 1) / 2) * width}
            cy={((1 - hover.y) / 2) * height}
            r={5}
            fill="none"
            stroke={TOKENS.accent.clay}
            strokeWidth={1.5}
          />
        </svg>
      ) : null}
      {hover && prediction !== null ? (
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            fontFamily: TOKENS.font.mono,
            fontSize: 10,
            background: TOKENS.bg.elevated,
            border: `1px solid ${TOKENS.bg.line}`,
            padding: "5px 8px",
            borderRadius: 6,
            color: TOKENS.ink.body,
            lineHeight: 1.5,
            pointerEvents: "none",
          }}
        >
          <div>x = {hover.x.toFixed(2)}</div>
          <div>y = {hover.y.toFixed(2)}</div>
          <div
            style={{
              color:
                prediction >= 0 ? TOKENS.sem.posWeight : TOKENS.sem.negWeight,
            }}
          >
            ŷ = {prediction.toFixed(3)}
          </div>
        </div>
      ) : null}
    </div>
  );
};
