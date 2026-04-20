from __future__ import annotations

from fastapi import APIRouter, HTTPException

from src.models.neural_network import NetworkStore
from src.schemas.network import (
    DatasetResponse,
    MetricsResponse,
    NetworkCreateRequest,
    NetworkCreateResponse,
    PredictRequest,
    TrainStepRequest,
)

router = APIRouter(prefix="/api")
store = NetworkStore()


@router.post("/network/create", response_model=NetworkCreateResponse)
def create_network(payload: NetworkCreateRequest) -> NetworkCreateResponse:
    try:
        network = store.create(payload)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    dataset = DatasetResponse(
        name=network.dataset.name,
        points=network.dataset.points.tolist(),
        labels=network.dataset.labels.tolist(),
        description=network.dataset.description,
    )
    metrics = MetricsResponse.model_validate(network.metrics())
    return NetworkCreateResponse(
        network_id=network.id, dataset=dataset, metrics=metrics, config=payload
    )


@router.post("/network/train/step", response_model=MetricsResponse)
def train_step(payload: TrainStepRequest) -> MetricsResponse:
    try:
        network = store.get(payload.network_id)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="network not found") from error

    for _ in range(max(1, payload.steps)):
        network.train_epoch()
    return MetricsResponse.model_validate(network.metrics())


@router.post("/network/predict", response_model=MetricsResponse)
def predict(payload: PredictRequest) -> MetricsResponse:
    try:
        network = store.get(payload.network_id)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="network not found") from error

    metrics = network.metrics()
    metrics["boundary"] = network.predict_grid(payload.grid_size)
    metrics["boundary_size"] = payload.grid_size
    return MetricsResponse.model_validate(metrics)


@router.get("/datasets/{name}", response_model=DatasetResponse)
def get_dataset(name: str) -> DatasetResponse:
    from src.models.neural_network import generate_dataset

    if name not in {"circles", "xor", "spiral", "gaussian_blobs"}:
        raise HTTPException(status_code=404, detail="dataset not found")
    dataset = generate_dataset(name=name, seed=7)
    return DatasetResponse(
        name=dataset.name,
        points=dataset.points.tolist(),
        labels=dataset.labels.tolist(),
        description=dataset.description,
    )
