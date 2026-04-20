"use client";

import type { NeuralNet } from "@/features/playground/lib/nn";
import { TOKENS } from "@/features/playground/lib/tokens";
import { ProbePanel } from "@/features/playground/components/MathExplainer/ProbePanel";
import { SelectedNodePanel } from "@/features/playground/components/MathExplainer/SelectedNodePanel";
import { TheoryPanel } from "@/features/playground/components/MathExplainer/TheoryPanel";
import type { SelectedDetails } from "@/features/playground/components/MathExplainer/types";
import type { SelectedNode } from "@/features/playground/components/NetworkVisualizer";

interface Props {
  selected: SelectedNode;
  selectedDetails: SelectedDetails | null;
  probe: [number, number] | null;
  probeForward: ReturnType<NeuralNet["forward"]> | null;
  layers: number[];
  net: NeuralNet | null;
  onClearSelection: () => void;
}

export const MathExplainer = ({
  selected,
  selectedDetails,
  probe,
  probeForward,
  layers,
  net,
  onClearSelection,
}: Props) => (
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
