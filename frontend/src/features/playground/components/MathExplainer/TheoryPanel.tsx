import { TOKENS } from "@/features/playground/lib/tokens";

export const TheoryPanel = () => (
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
      <strong>Hover the plane</strong> to watch a single input propagate through
      the net.
    </p>
  </div>
);
