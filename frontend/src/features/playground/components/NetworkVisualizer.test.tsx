import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { NetworkVisualizer } from "@/features/playground/components/NetworkVisualizer";
import { NeuralNet } from "@/features/playground/lib/nn";

describe("NetworkVisualizer", () => {
  test("renders layer labels", () => {
    const net = new NeuralNet({
      layers: [2, 3, 1],
      activation: "tanh",
      lr: 0.03,
    });

    render(
      <NetworkVisualizer
        net={net}
        selected={null}
        onSelect={() => undefined}
        hoverProbe={null}
        version={0}
      />,
    );

    expect(screen.getByText("INPUT")).toBeTruthy();
    expect(screen.getByText("OUTPUT")).toBeTruthy();
  });
});
