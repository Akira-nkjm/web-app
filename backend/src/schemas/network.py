from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

ActivationName = Literal["relu", "sigmoid", "tanh"]
LossName = Literal["cross_entropy", "mse"]
DatasetName = Literal["circles", "xor", "spiral", "gaussian_blobs"]


class DatasetResponse(BaseModel):
    name: DatasetName
    points: list[list[float]]
    labels: list[int]
    description: str


class NetworkCreateRequest(BaseModel):
    dataset: DatasetName
    input_size: int = 2
    hidden_layers: list[int] = Field(default_factory=lambda: [8, 8])
    output_size: int = 2
    activations: list[ActivationName] = Field(
        default_factory=lambda: ["tanh", "tanh", "sigmoid"]
    )
    learning_rate: float = 0.1
    momentum: float = 0.9
    batch_size: int = 32
    loss: LossName = "cross_entropy"
    train_split: float = 0.8
    seed: int = 7
    lr_decay: float = 0.98
    lr_decay_step: int = 10


class WeightSnapshot(BaseModel):
    layer_index: int
    rows: int
    cols: int
    values: list[list[float]]
    bias: list[float]


class MetricsResponse(BaseModel):
    epoch: int
    learning_rate: float
    train_loss: float
    val_loss: float
    accuracy: float
    val_accuracy: float
    weights: list[WeightSnapshot]
    boundary: list[list[float]]
    boundary_size: int


class NetworkCreateResponse(BaseModel):
    network_id: str
    dataset: DatasetResponse
    metrics: MetricsResponse
    config: NetworkCreateRequest


class TrainStepRequest(BaseModel):
    network_id: str
    steps: int = 1


class PredictRequest(BaseModel):
    network_id: str
    grid_size: int = 50
