import type { NeuralNet } from "@/features/playground/lib/nn";
import { TOKENS, mixHex } from "@/features/playground/lib/tokens";

interface Props {
  probe: [number, number];
  forward: ReturnType<NeuralNet["forward"]> | null;
  layers: number[];
}

interface ActivationRowProps {
  label: string;
  values: number[];
}

const ActivationRow = ({ label, values }: ActivationRowProps) => (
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

export const ProbePanel = ({ probe, forward, layers }: Props) => {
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
};
