"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Datasets } from "@/app/playground/_lib/nn";
import {
  TOKENS,
  countParams,
  type ActivationName,
  type DatasetName,
} from "@/app/playground/_lib/tokens";
import { ActivationCurve } from "@/app/playground/_components/WeightMatrix";
import { Button } from "@/app/playground/_components/ui/Button";
import { Segmented } from "@/app/playground/_components/ui/Segmented";
import { Slider } from "@/app/playground/_components/ui/Slider";

export function ControlPanel({
  datasetName,
  datasetCount,
  noise,
  lr,
  activation,
  layers,
  addClass,
  extraPointCount,
  onDatasetChange,
  onNoiseChange,
  onLrChange,
  onActivationChange,
  onAddClassChange,
  onClearPoints,
  onAddLayer,
  onRemoveLayer,
  onSetHidden,
}: {
  datasetName: DatasetName;
  datasetCount: number;
  noise: number;
  lr: number;
  activation: ActivationName;
  layers: number[];
  addClass: 1 | -1;
  extraPointCount: number;
  onDatasetChange: (name: DatasetName) => void;
  onNoiseChange: (noise: number) => void;
  onLrChange: (lr: number) => void;
  onActivationChange: (activation: ActivationName) => void;
  onAddClassChange: (value: 1 | -1) => void;
  onClearPoints: () => void;
  onAddLayer: () => void;
  onRemoveLayer: () => void;
  onSetHidden: (index: number, value: number) => void;
}) {
  const hiddenLayers = layers.slice(1, -1);

  return (
    <aside
      style={{
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 22,
        background: TOKENS.bg.panel,
        borderRight: `1px solid ${TOKENS.bg.line}`,
        overflow: "auto",
      }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="22" height="22" viewBox="0 0 22 22">
            <rect
              x="1"
              y="1"
              width="20"
              height="20"
              rx="5"
              fill={TOKENS.accent.clay}
            />
            <circle cx="7" cy="7" r="1.6" fill={TOKENS.ink.white} />
            <circle cx="15" cy="7" r="1.6" fill={TOKENS.ink.white} />
            <circle cx="7" cy="15" r="1.6" fill={TOKENS.ink.white} />
            <circle cx="15" cy="15" r="1.6" fill={TOKENS.ink.white} />
            <line
              x1="7"
              y1="7"
              x2="15"
              y2="15"
              stroke={TOKENS.ink.white}
              strokeWidth="0.8"
              opacity="0.7"
            />
            <line
              x1="15"
              y1="7"
              x2="7"
              y2="15"
              stroke={TOKENS.ink.white}
              strokeWidth="0.8"
              opacity="0.7"
            />
          </svg>
          <span
            style={{ fontSize: 13, fontWeight: 600, color: TOKENS.ink.body }}
          >
            Neural Playground
          </span>
          <span
            style={{
              marginLeft: "auto",
              fontFamily: TOKENS.font.mono,
              fontSize: 9,
              color: TOKENS.ink.faint,
              background: TOKENS.bg.sunken,
              padding: "2px 6px",
              borderRadius: 4,
            }}
          >
            v0.3
          </span>
        </div>
        <div
          style={{
            fontFamily: TOKENS.font.display,
            fontSize: 24,
            color: TOKENS.ink.black,
            marginTop: 16,
            lineHeight: 1.18,
            fontWeight: 400,
            letterSpacing: -0.3,
          }}
        >
          A feed-forward
          <br />
          net, by hand.
        </div>
        <div
          style={{
            fontFamily: TOKENS.font.serif,
            fontSize: 12.5,
            color: TOKENS.ink.dim,
            marginTop: 6,
            lineHeight: 1.55,
          }}
        >
          Module 01 — build a tiny classifier from two coordinates and watch it
          organise the plane.
        </div>
      </div>

      <SectionDivider />

      <Section
        label="Dataset"
        right={
          <span
            style={{
              fontFamily: TOKENS.font.mono,
              fontSize: 10,
              color: TOKENS.ink.faint,
            }}
          >
            {datasetCount} pts
          </span>
        }
      >
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
        >
          {(["xor", "circle", "spiral", "gauss"] as DatasetName[]).map(
            (name) => (
              <DatasetThumb
                key={name}
                name={name}
                active={datasetName === name}
                onClick={() => onDatasetChange(name)}
              />
            ),
          )}
        </div>

        <div style={{ marginTop: 14 }}>
          <Slider
            label="Noise"
            value={noise}
            min={0}
            max={0.5}
            step={0.01}
            onChange={onNoiseChange}
            format={(value) => value.toFixed(2)}
            color={TOKENS.accent.ochre}
          />
        </div>

        <div
          style={{
            marginTop: 12,
            display: "flex",
            gap: 6,
            alignItems: "center",
          }}
        >
          <span
            style={{ fontSize: 11, color: TOKENS.ink.dim, marginRight: "auto" }}
          >
            Click plot to add:
          </span>
          <Segmented
            options={[
              { value: 1, label: "+" },
              { value: -1, label: "−" },
            ]}
            value={addClass}
            onChange={onAddClassChange}
          />
        </div>

        {extraPointCount > 0 ? (
          <div
            style={{
              marginTop: 8,
              fontSize: 11,
              color: TOKENS.ink.dim,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>+{extraPointCount} custom</span>
            <button
              onClick={onClearPoints}
              style={{
                background: "transparent",
                border: "none",
                color: TOKENS.accent.clay,
                cursor: "pointer",
                fontSize: 11,
                padding: 0,
              }}
            >
              clear
            </button>
          </div>
        ) : null}
      </Section>

      <SectionDivider />

      <Section label="Hyperparameters">
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Slider
            label="Learning rate η"
            value={lr}
            min={0.001}
            max={0.3}
            step={0.001}
            onChange={onLrChange}
            format={(value) => value.toFixed(3)}
            color={TOKENS.accent.clay}
          />
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 6,
              }}
            >
              <span
                style={{ fontSize: 12, color: TOKENS.ink.dim, fontWeight: 500 }}
              >
                Activation σ
              </span>
              <ActivationCurve kind={activation} width={70} height={22} />
            </div>
            <Segmented
              options={["tanh", "relu", "sigmoid"]}
              value={activation}
              onChange={onActivationChange}
            />
          </div>
        </div>
      </Section>

      <SectionDivider />

      <Section
        label="Architecture"
        right={
          <span
            style={{
              color: TOKENS.ink.faint,
              fontFamily: TOKENS.font.mono,
              fontSize: 10,
            }}
          >
            [{layers.join(", ")}]
          </span>
        }
      >
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <Button size="sm" onClick={onAddLayer}>
            ＋ Layer
          </Button>
          <Button size="sm" onClick={onRemoveLayer}>
            − Layer
          </Button>
          <span
            style={{
              marginLeft: "auto",
              fontFamily: TOKENS.font.mono,
              fontSize: 10,
              color: TOKENS.ink.faint,
              alignSelf: "center",
            }}
          >
            {countParams(layers)} params
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {hiddenLayers.map((count, index) => (
            <Slider
              key={index}
              label={`Hidden L${index + 1}`}
              value={count}
              min={1}
              max={8}
              step={1}
              onChange={(value) => onSetHidden(index, value)}
              color={TOKENS.accent.plum}
            />
          ))}
        </div>
      </Section>

      <div
        style={{
          marginTop: "auto",
          paddingTop: 12,
          borderTop: `1px solid ${TOKENS.bg.line}`,
          fontFamily: TOKENS.font.mono,
          fontSize: 10,
          color: TOKENS.ink.faint,
          lineHeight: 1.9,
        }}
      >
        <KbdRow k="Space" v="train / pause" />
        <KbdRow k="S" v="step 1 epoch" />
        <KbdRow k="R" v="reset weights" />
        <KbdRow k="C" v="clear custom pts" />
      </div>
    </aside>
  );
}

function Section({
  label,
  right,
  children,
}: {
  label: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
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
}

function SectionDivider() {
  return <div style={{ height: 1, background: TOKENS.bg.line }} />;
}

function KbdRow({ k, v }: { k: string; v: string }) {
  return (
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
}

function DatasetThumb({
  name,
  active,
  onClick,
}: {
  name: DatasetName;
  active: boolean;
  onClick: () => void;
}) {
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
}
