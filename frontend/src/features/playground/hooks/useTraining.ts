import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { type Dataset, NeuralNet } from "@/features/playground/lib/nn";
import type { ActivationName } from "@/features/playground/lib/tokens";

export type TrainingConfig = {
  layers: number[];
  activation: ActivationName;
  lr: number;
  seed: number;
};

interface Props {
  config: TrainingConfig;
  dataset: Dataset;
}

export const useTraining = ({ config, dataset }: Props) => {
  const [version, setVersion] = useState(0);
  const [running, setRunning] = useState(false);
  const netRef = useRef<NeuralNet | null>(null);
  const rafRef = useRef<number | null>(null);

  const layerKey = useMemo(() => config.layers.join(","), [config.layers]);

  useEffect(() => {
    netRef.current = new NeuralNet(config);
    setVersion((current) => current + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.activation, config.lr, config.seed, layerKey]);

  const step = useCallback(
    (epochs = 1) => {
      if (!netRef.current) {
        return;
      }
      netRef.current.stepEpochs(dataset.X, dataset.Y, epochs);
      setVersion((current) => current + 1);
    },
    [dataset],
  );

  const reset = useCallback(() => {
    netRef.current = new NeuralNet({
      ...config,
      seed: (config.seed ?? 1) + Math.random(),
    });
    setVersion((current) => current + 1);
  }, [config]);

  const toggle = useCallback(() => {
    setRunning((current) => !current);
  }, []);

  useEffect(() => {
    if (!running) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    let last = 0;
    const loop = (time: number) => {
      if (time - last > 30) {
        step(2);
        last = time;
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [running, step]);

  const net = netRef.current;
  const loss = net?.lossHistory[net.lossHistory.length - 1] ?? null;
  const acc = net ? net.accuracy(dataset.X, dataset.Y) : null;

  return {
    net,
    running,
    toggle,
    step,
    reset,
    epoch: net?.epoch ?? 0,
    loss,
    acc,
    version,
  };
};
