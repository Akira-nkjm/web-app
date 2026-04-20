const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type DatasetName = "circles" | "xor" | "spiral" | "gaussian_blobs";
export type ActivationName = "relu" | "sigmoid" | "tanh";
export type LossName = "cross_entropy" | "mse";

export type DatasetResponse = {
  name: DatasetName;
  points: [number, number][];
  labels: number[];
  description: string;
};

export type WeightSnapshot = {
  layer_index: number;
  rows: number;
  cols: number;
  values: number[][];
  bias: number[];
};

export type MetricsResponse = {
  epoch: number;
  learning_rate: number;
  train_loss: number;
  val_loss: number;
  accuracy: number;
  val_accuracy: number;
  weights: WeightSnapshot[];
  boundary: number[][];
  boundary_size: number;
};

export type CreateNetworkPayload = {
  dataset: DatasetName;
  input_size: 2;
  hidden_layers: number[];
  output_size: 2;
  activations: ActivationName[];
  learning_rate: number;
  momentum: number;
  batch_size: number;
  loss: LossName;
  train_split: number;
  seed: number;
  lr_decay: number;
  lr_decay_step: number;
};

export type CreateNetworkResponse = {
  network_id: string;
  dataset: DatasetResponse;
  metrics: MetricsResponse;
  config: CreateNetworkPayload;
};

const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`API ${response.status}: ${await response.text()}`);
  }
  return (await response.json()) as T;
};

export const getDataset = (name: DatasetName): Promise<DatasetResponse> => {
  return apiFetch<DatasetResponse>(`/api/datasets/${name}`);
};

export const createNetwork = (
  payload: CreateNetworkPayload,
): Promise<CreateNetworkResponse> => {
  return apiFetch<CreateNetworkResponse>("/api/network/create", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

export const trainStep = (
  networkId: string,
  steps = 1,
): Promise<MetricsResponse> => {
  return apiFetch<MetricsResponse>("/api/network/train/step", {
    method: "POST",
    body: JSON.stringify({ network_id: networkId, steps }),
  });
};

export const predictGrid = (
  networkId: string,
  gridSize = 50,
): Promise<MetricsResponse> => {
  return apiFetch<MetricsResponse>("/api/network/predict", {
    method: "POST",
    body: JSON.stringify({ network_id: networkId, grid_size: gridSize }),
  });
};
