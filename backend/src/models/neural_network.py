from __future__ import annotations

from dataclasses import dataclass
from math import pi
from typing import Callable
from uuid import uuid4

import numpy as np

from src.schemas.network import (
    ActivationName,
    DatasetName,
    NetworkCreateRequest,
    WeightSnapshot,
)

Array = np.ndarray


def _relu(x: Array) -> Array:
    return np.maximum(0.0, x)


def _relu_grad(x: Array) -> Array:
    return (x > 0.0).astype(np.float64)


def _sigmoid(x: Array) -> Array:
    return 1.0 / (1.0 + np.exp(-np.clip(x, -50.0, 50.0)))


def _sigmoid_grad(x: Array) -> Array:
    sig = _sigmoid(x)
    return sig * (1.0 - sig)


def _tanh(x: Array) -> Array:
    return np.tanh(x)


def _tanh_grad(x: Array) -> Array:
    return 1.0 - np.tanh(x) ** 2


ACTIVATIONS: dict[
    ActivationName, tuple[Callable[[Array], Array], Callable[[Array], Array]]
] = {
    "relu": (_relu, _relu_grad),
    "sigmoid": (_sigmoid, _sigmoid_grad),
    "tanh": (_tanh, _tanh_grad),
}


@dataclass
class DatasetBundle:
    name: DatasetName
    points: Array
    labels: Array
    description: str


def one_hot(labels: Array, num_classes: int) -> Array:
    encoded = np.zeros((labels.size, num_classes), dtype=np.float64)
    encoded[np.arange(labels.size), labels] = 1.0
    return encoded


def softmax(logits: Array) -> Array:
    shifted = logits - np.max(logits, axis=1, keepdims=True)
    exp = np.exp(shifted)
    return exp / np.sum(exp, axis=1, keepdims=True)


def generate_dataset(name: DatasetName, seed: int, samples: int = 320) -> DatasetBundle:
    rng = np.random.default_rng(seed)
    if name == "xor":
        points = rng.uniform(-1.0, 1.0, size=(samples, 2))
        labels = ((points[:, 0] > 0) ^ (points[:, 1] > 0)).astype(np.int64)
        description = "Quadrants with XOR labels."
    elif name == "circles":
        half = samples // 2
        theta_inner = rng.uniform(0.0, 2 * pi, size=half)
        theta_outer = rng.uniform(0.0, 2 * pi, size=samples - half)
        inner = np.column_stack(
            (0.45 * np.cos(theta_inner), 0.45 * np.sin(theta_inner))
        )
        outer = np.column_stack(
            (0.95 * np.cos(theta_outer), 0.95 * np.sin(theta_outer))
        )
        points = np.vstack((inner, outer)) + rng.normal(0.0, 0.06, size=(samples, 2))
        labels = np.concatenate(
            (np.zeros(half, dtype=np.int64), np.ones(samples - half, dtype=np.int64))
        )
        description = "Two concentric noisy circles."
    elif name == "spiral":
        half = samples // 2
        radius = np.linspace(0.15, 1.0, half)
        theta = np.linspace(0.0, 3.5 * pi, half)
        spiral_a = np.column_stack((radius * np.cos(theta), radius * np.sin(theta)))
        spiral_b = np.column_stack(
            (radius * np.cos(theta + pi), radius * np.sin(theta + pi))
        )
        points = np.vstack((spiral_a, spiral_b)) + rng.normal(
            0.0, 0.05, size=(samples, 2)
        )
        labels = np.concatenate(
            (np.zeros(half, dtype=np.int64), np.ones(samples - half, dtype=np.int64))
        )
        description = "Interleaving binary spirals."
    else:
        centers = np.array([[-0.8, -0.3], [0.8, 0.4]], dtype=np.float64)
        points = np.vstack(
            (
                rng.normal(centers[0], 0.26, size=(samples // 2, 2)),
                rng.normal(centers[1], 0.3, size=(samples - samples // 2, 2)),
            )
        )
        labels = np.concatenate(
            (
                np.zeros(samples // 2, dtype=np.int64),
                np.ones(samples - samples // 2, dtype=np.int64),
            )
        )
        description = "Two Gaussian blobs with overlap."

    permutation = rng.permutation(points.shape[0])
    return DatasetBundle(
        name=name,
        points=points[permutation],
        labels=labels[permutation],
        description=description,
    )


class NeuralNetwork:
    def __init__(self, config: NetworkCreateRequest):
        self.config = config
        self.id = str(uuid4())
        self.rng = np.random.default_rng(config.seed)
        self.dataset = generate_dataset(config.dataset, config.seed)
        self.epoch = 0
        self.current_lr = config.learning_rate

        layer_sizes = [config.input_size, *config.hidden_layers, config.output_size]
        if len(config.activations) != len(layer_sizes) - 1:
            raise ValueError(
                "activations must match the number of layers excluding input"
            )

        self.weights: list[Array] = []
        self.biases: list[Array] = []
        self.velocity_w: list[Array] = []
        self.velocity_b: list[Array] = []
        self.activations = config.activations

        for fan_in, fan_out, activation in zip(
            layer_sizes[:-1], layer_sizes[1:], config.activations
        ):
            scale = (
                np.sqrt(2.0 / fan_in) if activation == "relu" else np.sqrt(1.0 / fan_in)
            )
            weight = self.rng.normal(0.0, scale, size=(fan_in, fan_out))
            bias = np.zeros((1, fan_out), dtype=np.float64)
            self.weights.append(weight.astype(np.float64))
            self.biases.append(bias)
            self.velocity_w.append(np.zeros_like(weight, dtype=np.float64))
            self.velocity_b.append(np.zeros_like(bias, dtype=np.float64))

        split_index = max(1, int(len(self.dataset.points) * config.train_split))
        self.x_train = self.dataset.points[:split_index]
        self.y_train = self.dataset.labels[:split_index]
        self.x_val = self.dataset.points[split_index:]
        self.y_val = self.dataset.labels[split_index:]
        if self.x_val.size == 0:
            self.x_val = self.x_train.copy()
            self.y_val = self.y_train.copy()

    def _forward(self, x: Array) -> tuple[list[Array], list[Array]]:
        activations = [x]
        zs: list[Array] = []
        current = x
        for index, (weight, bias, activation_name) in enumerate(
            zip(self.weights, self.biases, self.activations)
        ):
            z = current @ weight + bias
            zs.append(z)
            if index == len(self.weights) - 1 and self.config.loss == "cross_entropy":
                current = softmax(z)
            else:
                activation_fn, _ = ACTIVATIONS[activation_name]
                current = activation_fn(z)
            activations.append(current)
        return activations, zs

    def _loss_and_accuracy(self, x: Array, y: Array) -> tuple[float, float]:
        activations, _ = self._forward(x)
        prediction = activations[-1]
        if self.config.loss == "cross_entropy":
            target = one_hot(y, self.config.output_size)
            loss = -np.mean(
                np.sum(target * np.log(np.clip(prediction, 1e-9, 1.0)), axis=1)
            )
        else:
            target = one_hot(y, self.config.output_size)
            loss = float(np.mean((prediction - target) ** 2))
        predicted_class = np.argmax(prediction, axis=1)
        accuracy = float(np.mean(predicted_class == y))
        return float(loss), accuracy

    def _backward(
        self, activations: list[Array], zs: list[Array], y_true: Array
    ) -> tuple[list[Array], list[Array]]:
        target = one_hot(y_true, self.config.output_size)
        grad_w = [np.zeros_like(weight) for weight in self.weights]
        grad_b = [np.zeros_like(bias) for bias in self.biases]

        if self.config.loss == "cross_entropy":
            delta = activations[-1] - target
        else:
            delta = 2.0 * (activations[-1] - target)
            _, derivative = ACTIVATIONS[self.activations[-1]]
            delta *= derivative(zs[-1])

        batch_len = y_true.shape[0]
        grad_w[-1] = activations[-2].T @ delta / batch_len
        grad_b[-1] = np.mean(delta, axis=0, keepdims=True)

        for layer_index in range(len(self.weights) - 2, -1, -1):
            _, derivative = ACTIVATIONS[self.activations[layer_index]]
            delta = (delta @ self.weights[layer_index + 1].T) * derivative(
                zs[layer_index]
            )
            grad_w[layer_index] = activations[layer_index].T @ delta / batch_len
            grad_b[layer_index] = np.mean(delta, axis=0, keepdims=True)

        return grad_w, grad_b

    def _apply_gradients(self, grad_w: list[Array], grad_b: list[Array]) -> None:
        for index in range(len(self.weights)):
            self.velocity_w[index] = (
                self.config.momentum * self.velocity_w[index]
                - self.current_lr * grad_w[index]
            )
            self.velocity_b[index] = (
                self.config.momentum * self.velocity_b[index]
                - self.current_lr * grad_b[index]
            )
            self.weights[index] += self.velocity_w[index]
            self.biases[index] += self.velocity_b[index]

    def train_epoch(self) -> None:
        permutation = self.rng.permutation(self.x_train.shape[0])
        x_train = self.x_train[permutation]
        y_train = self.y_train[permutation]
        batch_size = max(1, min(self.config.batch_size, x_train.shape[0]))

        for start in range(0, x_train.shape[0], batch_size):
            end = start + batch_size
            batch_x = x_train[start:end]
            batch_y = y_train[start:end]
            activations, zs = self._forward(batch_x)
            grad_w, grad_b = self._backward(activations, zs, batch_y)
            self._apply_gradients(grad_w, grad_b)

        self.epoch += 1
        if self.epoch % max(1, self.config.lr_decay_step) == 0:
            self.current_lr *= self.config.lr_decay

    def predict_proba(self, x: Array) -> Array:
        activations, _ = self._forward(x)
        output = activations[-1]
        if output.shape[1] == 1:
            return np.column_stack((1.0 - output[:, 0], output[:, 0]))
        if self.config.loss == "mse":
            normalized = output - output.min(axis=1, keepdims=True)
            denom = np.sum(normalized, axis=1, keepdims=True)
            return np.divide(normalized, np.clip(denom, 1e-9, None))
        return output

    def predict_grid(self, grid_size: int = 50) -> list[list[float]]:
        extent = 1.6
        xs = np.linspace(-extent, extent, grid_size)
        ys = np.linspace(-extent, extent, grid_size)
        mesh = np.array([[x, y] for y in ys for x in xs], dtype=np.float64)
        probabilities = self.predict_proba(mesh)[:, 1].reshape(grid_size, grid_size)
        return probabilities.tolist()

    def metrics(
        self,
    ) -> dict[str, float | int | list[WeightSnapshot] | list[list[float]]]:
        train_loss, accuracy = self._loss_and_accuracy(self.x_train, self.y_train)
        val_loss, val_accuracy = self._loss_and_accuracy(self.x_val, self.y_val)
        weights = [
            WeightSnapshot(
                layer_index=index,
                rows=weight.shape[0],
                cols=weight.shape[1],
                values=np.round(weight, 4).tolist(),
                bias=np.round(bias.flatten(), 4).tolist(),
            )
            for index, (weight, bias) in enumerate(zip(self.weights, self.biases))
        ]
        return {
            "epoch": self.epoch,
            "learning_rate": round(float(self.current_lr), 6),
            "train_loss": round(train_loss, 6),
            "val_loss": round(val_loss, 6),
            "accuracy": round(accuracy, 6),
            "val_accuracy": round(val_accuracy, 6),
            "weights": weights,
            "boundary": self.predict_grid(50),
            "boundary_size": 50,
        }


class NetworkStore:
    def __init__(self) -> None:
        self._networks: dict[str, NeuralNetwork] = {}

    def create(self, config: NetworkCreateRequest) -> NeuralNetwork:
        network = NeuralNetwork(config)
        self._networks[network.id] = network
        return network

    def get(self, network_id: str) -> NeuralNetwork:
        network = self._networks.get(network_id)
        if network is None:
            raise KeyError(network_id)
        return network
