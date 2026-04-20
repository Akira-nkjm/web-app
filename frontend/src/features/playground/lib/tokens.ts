export const TOKENS = {
  bg: {
    base: "#F1F0E4",
    panel: "#F7F5EA",
    elevated: "#FFFFFF",
    sunken: "#E6E4D2",
    hover: "#EBE9D9",
    line: "rgba(60,60,30,0.08)",
    lineStrong: "rgba(60,60,30,0.16)",
    plot: "#F7F5EA",
  },
  ink: {
    black: "#181818",
    body: "#2C2A28",
    dim: "#6B655E",
    faint: "#8E867C",
    muted: "#B8B0A3",
    white: "#FFFFFF",
  },
  accent: {
    clay: "#6B7A3A",
    clayDeep: "#4F5A26",
    ochre: "#9BA55E",
    sage: "#7A8B5A",
    rust: "#8A6A2A",
    plum: "#4E5A36",
    cream: "#E3E2CB",
  },
  sem: {
    posWeight: "#6B7A3A",
    negWeight: "#8A6A2A",
    posAct: "#9BA55E",
    negAct: "#4E5A36",
    loss: "#6B7A3A",
    acc: "#7A8B5A",
    emphasis: "#6B7A3A",
  },
  font: {
    serif: "var(--font-fraunces), Georgia, serif",
    display: "var(--font-fraunces), Georgia, serif",
    sans: "var(--font-inter), system-ui, sans-serif",
    mono: "var(--font-jetbrains-mono), ui-monospace, monospace",
    math: "var(--font-fraunces), Georgia, serif",
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    pill: 999,
  },
  shadow: {
    sm: "0 1px 2px rgba(60,60,30,0.04), 0 1px 3px rgba(60,60,30,0.06)",
    md: "0 2px 4px rgba(60,60,30,0.05), 0 8px 24px rgba(60,60,30,0.06)",
  },
} as const;

export type DatasetName = "xor" | "circle" | "spiral" | "gauss";
export type ActivationName = "tanh" | "relu" | "sigmoid";
export type ScaleName = "linear" | "log";

export const hexToRgb = (hex: string) => {
  const value = hex.replace("#", "");
  const parts =
    value.length === 3
      ? value.split("").map((c) => Number.parseInt(c + c, 16))
      : [
          Number.parseInt(value.slice(0, 2), 16),
          Number.parseInt(value.slice(2, 4), 16),
          Number.parseInt(value.slice(4, 6), 16),
        ];
  return { r: parts[0], g: parts[1], b: parts[2] };
};

export const mixHex = (a: string, b: string, t: number) => {
  const from = hexToRgb(a);
  const to = hexToRgb(b);
  const r = Math.round(from.r * (1 - t) + to.r * t);
  const g = Math.round(from.g * (1 - t) + to.g * t);
  const blue = Math.round(from.b * (1 - t) + to.b * t);
  return `rgb(${r},${g},${blue})`;
};

export const countParams = (layers: number[]) => {
  let params = 0;
  for (let i = 0; i < layers.length - 1; i += 1) {
    params += layers[i] * layers[i + 1] + layers[i + 1];
  }
  return params;
};
