"use client";

import { useEffect, useMemo, useState } from "react";

import { ControlPanel } from "@/app/playground/_components/ControlPanel";
import { DecisionBoundary } from "@/app/playground/_components/DecisionBoundary";
import { LossChart } from "@/app/playground/_components/LossChart";
import { MathExplainer } from "@/app/playground/_components/MathExplainer";
import {
  NetworkVisualizer,
  type SelectedNode,
} from "@/app/playground/_components/NetworkVisualizer";
import { WeightMatrix } from "@/app/playground/_components/WeightMatrix";
import { Badge } from "@/app/playground/_components/ui/Badge";
import { Button } from "@/app/playground/_components/ui/Button";
import { Panel } from "@/app/playground/_components/ui/Panel";
import { Segmented } from "@/app/playground/_components/ui/Segmented";
import { Stat } from "@/app/playground/_components/ui/Stat";
import { useTraining } from "@/app/playground/_hooks/useTraining";
import { Datasets } from "@/app/playground/_lib/nn";
import {
  TOKENS,
  type ActivationName,
  type DatasetName,
  type ScaleName,
} from "@/app/playground/_lib/tokens";

export default function PlaygroundPage() {
  return <PlaygroundDashboard />;
}

export function PlaygroundDashboard() {
  const [activation, setActivation] = useState<ActivationName>("tanh");
  const [lr, setLr] = useState(0.03);
  const [datasetName, setDatasetName] = useState<DatasetName>("spiral");
  const [layers, setLayers] = useState([2, 6, 6, 1]);
  const [noise, setNoise] = useState(0.18);
  const [extraPoints, setExtraPoints] = useState<[number, number, 1 | -1][]>(
    [],
  );
  const [addClass, setAddClass] = useState<1 | -1>(1);
  const [lossScale, setLossScale] = useState<ScaleName>("linear");
  const [selected, setSelected] = useState<SelectedNode>(null);
  const [probe, setProbe] = useState<[number, number] | null>(null);
  const [showContours, setShowContours] = useState(true);
  const [accHistory, setAccHistory] = useState<number[]>([]);
  const [viewportWidth, setViewportWidth] = useState(1600);

  useEffect(() => {
    const sync = () => setViewportWidth(window.innerWidth);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  const baseDataset = useMemo(
    () => Datasets[datasetName](160, noise),
    [datasetName, noise],
  );
  const dataset = useMemo(
    () =>
      extraPoints.length === 0
        ? baseDataset
        : {
            X: [
              ...baseDataset.X,
              ...extraPoints.map(
                (point) => point.slice(0, 2) as [number, number],
              ),
            ],
            Y: [...baseDataset.Y, ...extraPoints.map((point) => [point[2]])],
          },
    [baseDataset, extraPoints],
  );

  const config = useMemo(
    () => ({ layers, activation, lr, seed: 1 }),
    [activation, layers, lr],
  );
  const trainer = useTraining({ config, dataset });

  useEffect(() => {
    if (!trainer.net) {
      setAccHistory([]);
      return;
    }
    const history = trainer.net.lossHistory;
    if (history.length < accHistory.length) {
      setAccHistory([]);
      return;
    }
    if (history.length > accHistory.length && trainer.acc !== null) {
      setAccHistory((current) => [...current, trainer.acc ?? 0].slice(-500));
    }
  }, [accHistory.length, trainer.acc, trainer.net, trainer.version]);

  useEffect(() => {
    setSelected(null);
  }, [layers]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT"
      ) {
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        trainer.toggle();
      } else if (event.key === "s" || event.key === "S") {
        trainer.step(1);
      } else if (event.key === "r" || event.key === "R") {
        trainer.reset();
      } else if (event.key === "c" || event.key === "C") {
        setExtraPoints([]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [trainer]);

  const setHidden = (index: number, value: number) => {
    setLayers((current) => {
      const next = [...current];
      next[index + 1] = Math.max(1, Math.min(8, Math.round(value)));
      return next;
    });
  };

  const addLayer = () => {
    setLayers((current) => {
      if (current.length >= 5) {
        return current;
      }
      const next = [...current];
      next.splice(next.length - 1, 0, 4);
      return next;
    });
  };

  const removeLayer = () => {
    setLayers((current) => {
      if (current.length <= 3) {
        return current;
      }
      const next = [...current];
      next.splice(next.length - 2, 1);
      return next;
    });
  };

  const selectedDetails = useMemo(() => {
    if (!selected || !trainer.net) {
      return null;
    }
    if (selected.layer === 0) {
      return { kind: "input" as const, label: `x${selected.idx + 1}` };
    }
    const weights = trainer.net.W[selected.layer - 1];
    const bias = trainer.net.b[selected.layer - 1];
    const incoming = weights[selected.idx];
    const b = bias[selected.idx];
    let outgoing: number[] | null = null;
    if (selected.layer < trainer.net.layers.length - 1) {
      outgoing = trainer.net.W[selected.layer].map((row) => row[selected.idx]);
    }
    return {
      kind: "hidden" as const,
      wIn: incoming,
      b,
      wOut: outgoing,
      label: `a${selected.layer}_${selected.idx + 1}`,
    };
  }, [selected, trainer.net, trainer.version]);

  const probeForward = useMemo(() => {
    if (!probe || !trainer.net) {
      return null;
    }
    return trainer.net.forward(probe);
  }, [probe, trainer.net, trainer.version]);

  const isStacked = viewportWidth < 1180;
  const isThreeColumn = viewportWidth >= 1320;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: `
          radial-gradient(circle at top left, rgba(155,165,94,0.24), transparent 32%),
          radial-gradient(circle at top right, rgba(138,106,42,0.18), transparent 28%),
          linear-gradient(180deg, ${TOKENS.bg.base} 0%, #ECE8D6 100%)
        `,
        padding: isStacked ? 12 : 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1400,
          minHeight: isStacked ? "auto" : 920,
          margin: "0 auto",
          background: TOKENS.bg.base,
          border: `1px solid ${TOKENS.bg.lineStrong}`,
          borderRadius: 20,
          boxShadow: TOKENS.shadow.md,
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: isThreeColumn
            ? "320px minmax(0,1fr) 300px"
            : isStacked
              ? "1fr"
              : "320px minmax(0,1fr)",
        }}
      >
        <ControlPanel
          datasetName={datasetName}
          datasetCount={dataset.X.length}
          noise={noise}
          lr={lr}
          activation={activation}
          layers={layers}
          addClass={addClass}
          extraPointCount={extraPoints.length}
          onDatasetChange={(name) => {
            setDatasetName(name);
            setExtraPoints([]);
          }}
          onNoiseChange={setNoise}
          onLrChange={setLr}
          onActivationChange={setActivation}
          onAddClassChange={setAddClass}
          onClearPoints={() => setExtraPoints([])}
          onAddLayer={addLayer}
          onRemoveLayer={removeLayer}
          onSetHidden={setHidden}
        />

        <main
          style={{
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            overflow: "hidden",
          }}
        >
          <HeaderBar trainer={trainer} />
          <StatsStrip trainer={trainer} datasetCount={dataset.X.length} />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: isStacked ? "1fr" : "1.35fr 1fr",
              gap: 14,
              flex: 1,
              minHeight: 0,
            }}
          >
            <Panel
              title="network"
              subtitle="click a unit to inspect"
              bodyStyle={{ display: "flex", flexDirection: "column", gap: 8 }}
            >
              <NetworkVisualizer
                net={trainer.net}
                sample={dataset.X[0]}
                hoverProbe={probe}
                selected={selected}
                onSelect={setSelected}
                width={640}
                height={340}
                version={trainer.version}
              />
              <div
                style={{
                  display: "flex",
                  gap: 18,
                  flexWrap: "wrap",
                  marginTop: 2,
                }}
              >
                <LegendDot color={TOKENS.sem.posWeight} label="w > 0" />
                <LegendDot color={TOKENS.sem.negWeight} label="w < 0" />
                <LegendDot color={TOKENS.sem.posAct} label="a > 0" />
                <LegendDot color={TOKENS.sem.negAct} label="a < 0" />
                <span
                  style={{
                    marginLeft: "auto",
                    fontFamily: TOKENS.font.mono,
                    fontSize: 10,
                    color: TOKENS.ink.faint,
                  }}
                >
                  edge width ∝ |w|
                </span>
              </div>
            </Panel>

            <Panel
              title="decision boundary"
              subtitle="ŷ(x, y), hover to probe"
              bodyStyle={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                alignItems: "center",
              }}
            >
              <DecisionBoundary
                net={trainer.net}
                dataset={dataset}
                width={340}
                height={340}
                resolution={64}
                showContours={showContours}
                version={trainer.version}
                onProbe={setProbe}
                onAddPoint={(point, cls) =>
                  setExtraPoints((current) => [
                    ...current,
                    [point[0], point[1], cls],
                  ])
                }
                addClass={addClass}
              />
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  width: "100%",
                  fontSize: 11,
                  color: TOKENS.ink.dim,
                }}
              >
                <label
                  style={{
                    display: "flex",
                    gap: 5,
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={showContours}
                    onChange={(event) => setShowContours(event.target.checked)}
                  />
                  contour lines
                </label>
                <span
                  style={{
                    marginLeft: "auto",
                    fontFamily: TOKENS.font.mono,
                    fontSize: 10,
                    color: TOKENS.ink.faint,
                  }}
                >
                  olive ring = misclassified
                </span>
              </div>
            </Panel>

            <Panel
              title="training curves"
              subtitle="MSE(θ) & accuracy over epochs"
              bodyStyle={{ display: "flex", flexDirection: "column", gap: 6 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  marginTop: -4,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: TOKENS.font.serif,
                    fontSize: 12.5,
                    color: TOKENS.ink.dim,
                  }}
                >
                  Output always uses tanh; hidden σ = {activation}.{" "}
                  <span style={{ color: TOKENS.accent.clay }}>
                    η = {lr.toFixed(3)}
                  </span>
                </div>
                <Segmented
                  options={[
                    { value: "linear", label: "linear" },
                    { value: "log", label: "log" },
                  ]}
                  value={lossScale}
                  onChange={setLossScale}
                />
              </div>
              <LossChart
                history={trainer.net?.lossHistory ?? []}
                accHistory={accHistory}
                width={620}
                height={150}
                scale={lossScale}
              />
            </Panel>

            <Panel
              title="weight matrices"
              subtitle="W⁽ˡ⁾ per layer"
              bodyStyle={{
                display: "flex",
                gap: 18,
                alignItems: "flex-start",
                flexWrap: "wrap",
              }}
            >
              {trainer.net?.W.map((weights, index) => (
                <WeightMatrix
                  key={index}
                  W={weights}
                  label={
                    <span>
                      W<sup>({index + 1})</sup>
                    </span>
                  }
                  cellSize={Math.min(22, Math.max(10, 110 / weights[0].length))}
                />
              ))}
            </Panel>
          </div>
        </main>

        {isThreeColumn ? (
          <MathExplainer
            selected={selected}
            selectedDetails={selectedDetails}
            probe={probe}
            probeForward={probeForward}
            layers={layers}
            net={trainer.net}
            onClearSelection={() => setSelected(null)}
          />
        ) : (
          <div
            style={{
              padding: 24,
              borderTop: `1px solid ${TOKENS.bg.line}`,
              background: TOKENS.bg.panel,
            }}
          >
            <MathExplainer
              selected={selected}
              selectedDetails={selectedDetails}
              probe={probe}
              probeForward={probeForward}
              layers={layers}
              net={trainer.net}
              onClearSelection={() => setSelected(null)}
            />
          </div>
        )}
      </div>
    </main>
  );
}

function HeaderBar({ trainer }: { trainer: ReturnType<typeof useTraining> }) {
  return (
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
}

function StatsStrip({
  trainer,
  datasetCount,
}: {
  trainer: ReturnType<typeof useTraining>;
  datasetCount: number;
}) {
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
}

function Divider({ vertical = false }: { vertical?: boolean }) {
  return vertical ? (
    <div style={{ width: 1, height: 32, background: TOKENS.bg.lineStrong }} />
  ) : (
    <div style={{ height: 1, background: TOKENS.bg.line }} />
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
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
}
