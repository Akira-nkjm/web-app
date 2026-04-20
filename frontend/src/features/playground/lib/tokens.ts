export { TOKENS, HEX, hexToRgb, mixHex } from "@/shared/lib/tokens";

export type DatasetName = "xor" | "circle" | "spiral" | "gauss";
export type ActivationName = "tanh" | "relu" | "sigmoid";
export type ScaleName = "linear" | "log";

export const countParams = (layers: number[]) => {
  let params = 0;
  for (let i = 0; i < layers.length - 1; i += 1) {
    params += layers[i] * layers[i + 1] + layers[i + 1];
  }
  return params;
};
