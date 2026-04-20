import type { useTraining } from "@/features/playground/hooks/useTraining";
import { TOKENS } from "@/features/playground/lib/tokens";
import { Badge } from "@/features/playground/components/ui/Badge";
import { Stat } from "@/features/playground/components/ui/Stat";

interface Props {
  trainer: ReturnType<typeof useTraining>;
  datasetCount: number;
}

const Divider = ({ vertical = false }: { vertical?: boolean }) =>
  vertical ? (
    <div style={{ width: 1, height: 32, background: TOKENS.bg.lineStrong }} />
  ) : (
    <div style={{ height: 1, background: TOKENS.bg.line }} />
  );

export const StatsStrip = ({ trainer, datasetCount }: Props) => {
  const lossHistory = trainer.net?.lossHistory ?? [];
  const deltaLoss =
    lossHistory.length >= 2
      ? lossHistory[lossHistory.length - 1] -
        lossHistory[lossHistory.length - 2]
      : 0;

  return (
    <div
      style={{
        background: TOKENS.bg.panel,
        border: `1px solid ${TOKENS.bg.line}`,
        borderRadius: 12,
        padding: "14px 20px",
        display: "flex",
        gap: 32,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <Stat label="epoch" value={trainer.epoch} />
      <Divider vertical />
      <Stat
        label="loss"
        value={(trainer.loss ?? 0).toFixed(4)}
        color={TOKENS.accent.clay}
      />
      <span
        style={{
          fontFamily: TOKENS.font.mono,
          fontSize: 10,
          color: deltaLoss <= 0 ? TOKENS.accent.sage : TOKENS.accent.rust,
          marginLeft: -20,
          marginTop: 10,
        }}
      >
        {deltaLoss <= 0 ? "▼" : "▲"}
        {Math.abs(deltaLoss).toFixed(4)}
      </span>
      <Divider vertical />
      <Stat
        label="accuracy"
        value={((trainer.acc ?? 0) * 100).toFixed(1)}
        unit="%"
        color={TOKENS.accent.sage}
      />
      <Divider vertical />
      <Stat label="dataset" value={datasetCount} unit="pts" />
      <div style={{ flex: 1 }} />
      <Badge color={trainer.running ? TOKENS.accent.clay : TOKENS.ink.muted}>
        {trainer.running ? "● TRAINING" : "○ PAUSED"}
      </Badge>
    </div>
  );
};
