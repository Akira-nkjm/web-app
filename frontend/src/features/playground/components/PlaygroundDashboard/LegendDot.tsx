import { TOKENS } from "@/features/playground/lib/tokens";

interface Props {
  color: string;
  label: string;
}

export const LegendDot = ({ color, label }: Props) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
    <span
      style={{
        width: 9,
        height: 9,
        borderRadius: TOKENS.radius.pill,
        background: color,
      }}
    />
    <span
      style={{
        fontFamily: TOKENS.font.mono,
        fontSize: 10.5,
        color: TOKENS.ink.dim,
      }}
    >
      {label}
    </span>
  </div>
);
