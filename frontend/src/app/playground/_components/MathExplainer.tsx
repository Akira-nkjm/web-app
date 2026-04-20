"use client";

import type { NeuralNet } from "@/app/playground/_lib/nn";
import { TOKENS, mixHex } from "@/app/playground/_lib/tokens";
import type { SelectedNode } from "@/app/playground/_components/NetworkVisualizer";
import { Badge } from "@/app/playground/_components/ui/Badge";

type SelectedDetails =
  | { kind: "input"; label: string }
  | {
      kind: "hidden";
      wIn: number[];
      b: number;
      wOut: number[] | null;
      label: string;
    };

export function MathExplainer({
  selected,
  selectedDetails,
  probe,
  probeForward,
  layers,
  net,
  onClearSelection,
}: {
  selected: SelectedNode;
  selectedDetails: SelectedDetails | null;
  probe: [number, number] | null;
  probeForward: ReturnType<NeuralNet["forward"]> | null;
  layers: number[];
  net: NeuralNet | null;
  onClearSelection: () => void;
}) {
  return (
    <aside
      style={{
        padding: 22,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        background: TOKENS.bg.panel,
        borderLeft: `1px solid ${TOKENS.bg.line}`,
        overflow: "auto",
      }}
    >
      <div>
        <div
          style={{
            fontFamily: TOKENS.font.sans,
            fontSize: 10,
            color: TOKENS.ink.faint,
            fontWeight: 500,
            letterSpacing: 0.5,
            textTransform: "uppercase",
          }}
        >
          Inspector
        </div>
        <div
          style={{
            fontFamily: TOKENS.font.display,
            fontSize: 19,
            color: TOKENS.ink.black,
            marginTop: 2,
            fontWeight: 500,
          }}
        >
          {selected
            ? `unit ${selected.layer}.${selected.idx + 1}`
            : probe
              ? "plane probe"
              : "the update rule"}
        </div>
      </div>

      {!selected && !probe ? <TheoryPanel /> : null}
      {selected ? (
        <SelectedNodePanel
          details={selectedDetails}
          selected={selected}
          net={net}
          layers={layers}
          onClear={onClearSelection}
        />
      ) : null}
      {!selected && probe ? (
        <ProbePanel probe={probe} forward={probeForward} layers={layers} />
      ) : null}

      <div style={{ height: 1, background: TOKENS.bg.line }} />

      <div>
        <div
          style={{
            fontSize: 10.5,
            color: TOKENS.ink.faint,
            textTransform: "uppercase",
            marginBottom: 10,
            fontWeight: 500,
            letterSpacing: 0.5,
          }}
        >
          Forward-pass math
        </div>
        <div
          style={{
            fontFamily: TOKENS.font.math,
            fontSize: 15,
            color: TOKENS.ink.black,
            lineHeight: 1.9,
            fontStyle: "italic",
          }}
        >
          <div>
            z<sup>(l)</sup> = W<sup>(l)</sup>a<sup>(l−1)</sup> + b<sup>(l)</sup>
          </div>
          <div>
            a<sup>(l)</sup> = σ(z<sup>(l)</sup>)
          </div>
          <div style={{ color: TOKENS.accent.clay, marginTop: 6 }}>
            θ ← θ − η · ∂L/∂θ
          </div>
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: TOKENS.font.serif,
            fontSize: 11.5,
            color: TOKENS.ink.dim,
            lineHeight: 1.6,
          }}
        >
          Each epoch shuffles the dataset and applies one SGD update per point.
          The output layer uses tanh so ŷ ∈ (−1, 1); class sign gives the
          prediction.
        </div>
      </div>
    </aside>
  );
}

function TheoryPanel() {
  return (
    <div
      style={{
        fontFamily: TOKENS.font.serif,
        fontSize: 13,
        lineHeight: 1.65,
        color: TOKENS.ink.body,
      }}
    >
      <p style={{ margin: 0 }}>
        Each coloured circle is a <em>unit</em>. Each line is a weight — olive
        when positive, rust when negative, thicker when large.
      </p>
      <p style={{ marginTop: 10 }}>
        <strong>Click a unit</strong> to see what it looks at.{" "}
        <strong>Hover the plane</strong> to watch a single input propagate
        through the net.
      </p>
    </div>
  );
}

function SelectedNodePanel({
  details,
  selected,
  net,
  layers,
  onClear,
}: {
  details: SelectedDetails | null;
  selected: Exclude<SelectedNode, null>;
  net: NeuralNet | null;
  layers: number[];
  onClear: () => void;
}) {
  if (!details || !net) {
    return null;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Badge color={TOKENS.accent.clay}>
          layer {selected.layer}
          {selected.layer === 0
            ? " · input"
            : selected.layer === layers.length - 1
              ? " · output"
              : ""}
        </Badge>
        <span
          style={{
            fontFamily: TOKENS.font.mono,
            fontSize: 11,
            color: TOKENS.ink.dim,
          }}
        >
          unit {selected.idx + 1}
        </span>
        <button
          onClick={onClear}
          style={{
            marginLeft: "auto",
            background: "transparent",
            border: "none",
            fontSize: 11,
            color: TOKENS.ink.faint,
            cursor: "pointer",
            padding: 0,
          }}
        >
          × clear
        </button>
      </div>

      {details.kind === "input" ? (
        <div
          style={{
            fontFamily: TOKENS.font.serif,
            fontSize: 12.5,
            color: TOKENS.ink.dim,
            lineHeight: 1.6,
          }}
        >
          This is input coordinate{" "}
          <code
            style={{
              fontFamily: TOKENS.font.math,
              fontStyle: "italic",
              color: TOKENS.accent.clay,
            }}
          >
            {details.label}
          </code>
          . Its value flows into every hidden unit, weighted by the first column
          of W⁽¹⁾.
        </div>
      ) : (
        <>
          <div
            style={{
              fontFamily: TOKENS.font.math,
              fontSize: 14,
              fontStyle: "italic",
              color: TOKENS.ink.black,
              background: TOKENS.bg.sunken,
              padding: "10px 12px",
              borderRadius: 8,
              lineHeight: 1.5,
            }}
          >
            z ={" "}
            {details.wIn.map((weight, index) => (
              <span key={index}>
                {index > 0
                  ? weight >= 0
                    ? " + "
                    : " − "
                  : weight < 0
                    ? "−"
                    : ""}
                <span
                  style={{
                    color:
                      weight >= 0 ? TOKENS.sem.posWeight : TOKENS.sem.negWeight,
                    fontWeight: 600,
                  }}
                >
                  {Math.abs(weight).toFixed(2)}
                </span>
                <span style={{ color: TOKENS.ink.dim }}>
                  ·a{selected.layer - 1}_{index + 1}
                </span>
              </span>
            ))}{" "}
            {details.b >= 0 ? "+" : "−"}{" "}
            <span style={{ color: TOKENS.accent.ochre, fontWeight: 600 }}>
              {Math.abs(details.b).toFixed(2)}
            </span>
          </div>
          <div>
            <div
              style={{
                fontSize: 10,
                color: TOKENS.ink.faint,
                letterSpacing: 0.4,
                textTransform: "uppercase",
                marginBottom: 4,
                fontWeight: 500,
              }}
            >
              incoming weights
            </div>
            <WeightBars weights={details.wIn} />
          </div>
          {details.wOut ? (
            <div>
              <div
                style={{
                  fontSize: 10,
                  color: TOKENS.ink.faint,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                  marginBottom: 4,
                  fontWeight: 500,
                }}
              >
                outgoing weights
              </div>
              <WeightBars weights={details.wOut} />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function ProbePanel({
  probe,
  forward,
  layers,
}: {
  probe: [number, number];
  forward: ReturnType<NeuralNet["forward"]> | null;
  layers: number[];
}) {
  if (!forward) {
    return null;
  }

  const prediction = forward.acts[forward.acts.length - 1][0];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div
        style={{
          fontFamily: TOKENS.font.mono,
          fontSize: 11,
          color: TOKENS.ink.dim,
        }}
      >
        input = ({probe[0].toFixed(2)}, {probe[1].toFixed(2)})
      </div>
      <div
        style={{
          fontFamily: TOKENS.font.math,
          fontSize: 22,
          fontStyle: "italic",
          color: prediction >= 0 ? TOKENS.sem.posWeight : TOKENS.sem.negWeight,
        }}
      >
        ŷ = {prediction.toFixed(3)}
      </div>
      <div
        style={{
          fontFamily: TOKENS.font.serif,
          fontSize: 12,
          color: TOKENS.ink.dim,
          lineHeight: 1.5,
        }}
      >
        classified as{" "}
        <strong
          style={{
            color:
              prediction >= 0 ? TOKENS.sem.posWeight : TOKENS.sem.negWeight,
          }}
        >
          {prediction >= 0 ? "positive (+)" : "negative (−)"}
        </strong>{" "}
        because the sign of ŷ is {prediction >= 0 ? "positive" : "negative"}.
      </div>
      <div style={{ marginTop: 6 }}>
        <div
          style={{
            fontSize: 10,
            color: TOKENS.ink.faint,
            letterSpacing: 0.4,
            textTransform: "uppercase",
            marginBottom: 6,
            fontWeight: 500,
          }}
        >
          activations per layer
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {forward.acts.map((values, index) => (
            <ActivationRow
              key={index}
              label={
                index === 0
                  ? "x"
                  : index === layers.length - 1
                    ? "ŷ"
                    : `a${index}`
              }
              values={values}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ActivationRow({ label, values }: { label: string; values: number[] }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span
        style={{
          fontFamily: TOKENS.font.math,
          fontStyle: "italic",
          fontSize: 12,
          color: TOKENS.ink.body,
          width: 20,
        }}
      >
        {label}
      </span>
      <div style={{ display: "flex", gap: 3, flex: 1 }}>
        {values.map((value, index) => {
          const t = Math.tanh(value);
          const alpha = Math.min(1, Math.abs(t));
          const color = t >= 0 ? TOKENS.sem.posAct : TOKENS.sem.negAct;
          return (
            <div
              key={index}
              style={{
                flex: 1,
                height: 22,
                borderRadius: 3,
                background: mixHex(color, TOKENS.bg.plot, 1 - alpha * 0.85),
                border: `1px solid ${TOKENS.bg.line}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: TOKENS.font.mono,
                fontSize: 9,
                color: Math.abs(t) > 0.5 ? TOKENS.ink.white : TOKENS.ink.dim,
              }}
            >
              {value.toFixed(1)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeightBars({ weights }: { weights: number[] }) {
  const maxWeight = Math.max(...weights.map(Math.abs), 0.01);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {weights.map((weight, index) => {
        const pct = (Math.abs(weight) / maxWeight) * 100;
        return (
          <div
            key={index}
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <span
              style={{
                fontFamily: TOKENS.font.mono,
                fontSize: 9,
                color: TOKENS.ink.faint,
                width: 22,
              }}
            >
              {index + 1}
            </span>
            <div
              style={{
                flex: 1,
                height: 10,
                background: TOKENS.bg.sunken,
                borderRadius: 3,
                position: "relative",
                overflow: "hidden",
              }}
            >
              {weight >= 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    width: `${pct / 2}%`,
                    top: 0,
                    bottom: 0,
                    background: TOKENS.sem.posWeight,
                  }}
                />
              ) : (
                <div
                  style={{
                    position: "absolute",
                    right: "50%",
                    width: `${pct / 2}%`,
                    top: 0,
                    bottom: 0,
                    background: TOKENS.sem.negWeight,
                  }}
                />
              )}
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: 0,
                  bottom: 0,
                  width: 1,
                  background: TOKENS.bg.lineStrong,
                }}
              />
            </div>
            <span
              style={{
                fontFamily: TOKENS.font.mono,
                fontSize: 10,
                color:
                  weight >= 0 ? TOKENS.sem.posWeight : TOKENS.sem.negWeight,
                width: 46,
                textAlign: "right",
              }}
            >
              {weight >= 0 ? "+" : "−"}
              {Math.abs(weight).toFixed(2)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
