"use client";

import { useMemo } from "react";

import type { NeuralNet } from "@/features/playground/lib/nn";
import { TOKENS, mixHex } from "@/features/playground/lib/tokens";

export type SelectedNode = { layer: number; idx: number } | null;

interface Props {
  net: NeuralNet | null;
  sample?: number[];
  width?: number;
  height?: number;
  selected: SelectedNode;
  onSelect: (node: SelectedNode) => void;
  hoverProbe: number[] | null;
  version: number;
}

export const NetworkVisualizer = ({
  net,
  sample,
  width = 620,
  height = 380,
  selected,
  onSelect,
  hoverProbe,
  version,
}: Props) => {
  const probeX = hoverProbe ?? sample;
  const probeKey = probeX ? probeX.join(",") : "none";
  const { acts, zs } = useMemo(
    () => (net && probeX ? net.forward(probeX) : { acts: null, zs: null }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [net, probeKey, version],
  );

  if (!net) {
    return null;
  }

  const layers = net.layers;
  const padX = 50;
  const padY = 44;
  const inner = { x: padX, y: padY, w: width - padX * 2, h: height - padY * 2 };

  const columnX = (i: number) =>
    inner.x +
    (layers.length === 1 ? inner.w / 2 : (inner.w * i) / (layers.length - 1));
  const nodeY = (count: number, i: number) =>
    inner.y + (count === 1 ? inner.h / 2 : (inner.h * i) / (count - 1));

  let maxWeight = 0;
  for (const layer of net.W) {
    for (const row of layer) {
      for (const value of row) {
        maxWeight = Math.max(maxWeight, Math.abs(value));
      }
    }
  }
  maxWeight = maxWeight || 1;

  const edges = [];
  for (let l = 0; l < net.W.length; l += 1) {
    const matrix = net.W[l];
    const nFrom = layers[l];
    const nTo = layers[l + 1];
    const x1 = columnX(l);
    const x2 = columnX(l + 1);
    for (let j = 0; j < nTo; j += 1) {
      for (let k = 0; k < nFrom; k += 1) {
        const weight = matrix[j][k];
        const magnitude = Math.abs(weight) / maxWeight;
        const color = weight >= 0 ? TOKENS.sem.posWeight : TOKENS.sem.negWeight;
        let opacity = 0.1 + magnitude * 0.55;
        let strokeWidth = 0.4 + magnitude * 2.4;
        let emphasized = false;
        if (selected) {
          const isIncoming = selected.layer === l + 1 && selected.idx === j;
          const isOutgoing = selected.layer === l && selected.idx === k;
          if (isIncoming || isOutgoing) {
            opacity = 0.95;
            strokeWidth += 1.4;
            emphasized = true;
          } else {
            opacity *= 0.25;
          }
        }
        edges.push({
          x1,
          y1: nodeY(nFrom, k),
          x2,
          y2: nodeY(nTo, j),
          color,
          strokeWidth,
          opacity,
          emphasized,
        });
      }
    }
  }
  edges.sort((a, b) => Number(a.emphasized) - Number(b.emphasized));

  const nodes = [];
  for (let l = 0; l < layers.length; l += 1) {
    const count = layers[l];
    const x = columnX(l);
    for (let i = 0; i < count; i += 1) {
      const y = nodeY(count, i);
      const activation = acts ? acts[l][i] : 0;
      const t = Math.tanh(activation);
      const color =
        t >= 0
          ? mixHex(TOKENS.sem.posAct, TOKENS.bg.panel, 1 - Math.abs(t) * 0.85)
          : mixHex(TOKENS.sem.negAct, TOKENS.bg.panel, 1 - Math.abs(t) * 0.85);
      const isSelected = selected?.layer === l && selected.idx === i;
      nodes.push({
        x,
        y,
        layer: l,
        idx: i,
        activation,
        color,
        isSelected,
        t,
      });
    }
  }

  return (
    <svg
      width={width}
      height={height}
      style={{ display: "block", maxWidth: "100%" }}
    >
      {layers.map((count, i) => (
        <g key={`layer-${i}`}>
          <text
            x={columnX(i)}
            y={18}
            textAnchor="middle"
            style={{
              fill: TOKENS.ink.faint,
              fontFamily: TOKENS.font.sans,
              fontSize: 10,
              letterSpacing: 1.5,
              fontWeight: 500,
            }}
          >
            {i === 0
              ? "INPUT"
              : i === layers.length - 1
                ? "OUTPUT"
                : `HIDDEN L${i}`}
          </text>
          <text
            x={columnX(i)}
            y={height - 14}
            textAnchor="middle"
            style={{
              fill: TOKENS.ink.muted,
              fontFamily: TOKENS.font.mono,
              fontSize: 10,
            }}
          >
            {count} unit{count !== 1 ? "s" : ""}
          </text>
        </g>
      ))}

      <g>
        {edges.map((edge, index) => (
          <line
            key={index}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            stroke={edge.color}
            strokeWidth={edge.strokeWidth}
            opacity={edge.opacity}
            strokeLinecap="round"
          />
        ))}
      </g>

      <g>
        {nodes.map((node) => (
          <g
            key={`${node.layer}-${node.idx}`}
            style={{ cursor: "pointer" }}
            onClick={() =>
              onSelect(
                node.isSelected ? null : { layer: node.layer, idx: node.idx },
              )
            }
          >
            {node.isSelected ? (
              <circle
                cx={node.x}
                cy={node.y}
                r={18}
                fill="none"
                stroke={TOKENS.accent.clay}
                strokeWidth={2}
              />
            ) : null}
            <circle
              cx={node.x}
              cy={node.y}
              r={14}
              fill={TOKENS.bg.elevated}
              stroke={TOKENS.bg.lineStrong}
              strokeWidth={1}
            />
            <circle
              cx={node.x}
              cy={node.y}
              r={
                10 * (0.35 + 0.65 * Math.abs(Math.tanh(node.activation || 0.3)))
              }
              fill={node.color}
              opacity={0.95}
            />
            {acts &&
            zs &&
            (node.isSelected ||
              node.layer === 0 ||
              node.layer === layers.length - 1) ? (
              <text
                x={node.x}
                y={node.y + 3}
                textAnchor="middle"
                style={{
                  fill:
                    Math.abs(node.t) > 0.4 ? TOKENS.ink.white : TOKENS.ink.dim,
                  fontFamily: TOKENS.font.mono,
                  fontSize: 9,
                  fontWeight: 600,
                  pointerEvents: "none",
                }}
              >
                {node.activation.toFixed(2)}
              </text>
            ) : null}
          </g>
        ))}
      </g>
    </svg>
  );
};
