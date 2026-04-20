"use client";

import { useEffect, useState } from "react";

import { Datasets } from "@/features/playground/lib/nn";
import { TOKENS, type DatasetName } from "@/features/playground/lib/tokens";

interface Props {
  name: DatasetName;
  active: boolean;
  onClick: () => void;
}

export const DatasetThumb = ({ name, active, onClick }: Props) => {
  const [dataset, setDataset] = useState<ReturnType<
    (typeof Datasets)[typeof name]
  > | null>(null);

  useEffect(() => {
    setDataset(Datasets[name](40, 0.1));
  }, [name]);

  return (
    <button
      onClick={onClick}
      style={{
        background: active ? TOKENS.bg.elevated : TOKENS.bg.sunken,
        border: `1px solid ${active ? TOKENS.accent.clay : TOKENS.bg.line}`,
        borderRadius: 8,
        padding: 5,
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 3,
        transition: "all 120ms",
      }}
    >
      <svg width={54} height={54} viewBox="-1 -1 2 2">
        {dataset &&
          dataset.X.map((point, index) => (
            <circle
              key={index}
              cx={point[0]}
              cy={-point[1]}
              r={0.06}
              fill={
                dataset.Y[index][0] >= 0
                  ? TOKENS.sem.posWeight
                  : TOKENS.sem.negWeight
              }
            />
          ))}
      </svg>
      <span
        style={{
          fontSize: 10,
          color: active ? TOKENS.ink.body : TOKENS.ink.faint,
          fontWeight: 500,
        }}
      >
        {name}
      </span>
    </button>
  );
};
