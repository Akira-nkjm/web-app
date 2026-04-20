import type { useTraining } from "@/features/playground/hooks/useTraining";
import { TOKENS } from "@/features/playground/lib/tokens";
import { Button } from "@/features/playground/components/ui/Button";

interface Props {
  trainer: ReturnType<typeof useTraining>;
}

export const HeaderBar = ({ trainer }: Props) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 20,
      flexWrap: "wrap",
    }}
  >
    <div>
      <div
        style={{
          fontSize: 10.5,
          color: TOKENS.ink.faint,
          fontWeight: 500,
          letterSpacing: 0.4,
        }}
      >
        CHAPTER 1 · SUPERVISED CLASSIFICATION
      </div>
      <div
        style={{
          fontFamily: TOKENS.font.display,
          fontSize: 26,
          color: TOKENS.ink.black,
          fontWeight: 400,
          letterSpacing: -0.3,
          marginTop: 2,
        }}
      >
        The network is learning.
      </div>
    </div>
    <div
      style={{
        display: "flex",
        gap: 8,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <Button
        variant="solid"
        onClick={trainer.toggle}
        size="lg"
        color={trainer.running ? TOKENS.accent.rust : TOKENS.accent.clay}
      >
        {trainer.running ? "⏸ Pause" : "▶ Train"}
      </Button>
      <Button onClick={() => trainer.step(1)} size="lg">
        Step
      </Button>
      <Button onClick={trainer.reset} size="lg">
        Reset
      </Button>
    </div>
  </div>
);
