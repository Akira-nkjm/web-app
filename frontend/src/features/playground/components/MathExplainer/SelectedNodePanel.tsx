import type { NeuralNet } from "@/features/playground/lib/nn";
import { TOKENS } from "@/features/playground/lib/tokens";
import type { SelectedNode } from "@/features/playground/components/NetworkVisualizer";
import { Badge } from "@/features/playground/components/ui/Badge";
import type { SelectedDetails } from "@/features/playground/components/MathExplainer/types";

interface Props {
  details: SelectedDetails | null;
  selected: Exclude<SelectedNode, null>;
  net: NeuralNet | null;
  layers: number[];
  onClear: () => void;
}

interface WeightBarsProps {
  weights: number[];
}

const WeightBars = ({ weights }: WeightBarsProps) => {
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
};

export const SelectedNodePanel = ({
  details,
  selected,
  net,
  layers,
  onClear,
}: Props) => {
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
};
