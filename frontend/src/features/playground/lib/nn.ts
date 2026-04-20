import type {
  ActivationName,
  DatasetName,
} from "@/features/playground/lib/tokens";

export type Vector = number[];
export type Matrix = number[][];
export type Dataset = {
  X: Vector[];
  Y: Vector[];
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

const nrand = () => {
  let u = 0;
  let v = 0;
  while (u === 0) {
    u = Math.random();
  }
  while (v === 0) {
    v = Math.random();
  }
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const Activations = {
  tanh: {
    f: (x: number) => Math.tanh(x),
    df: (y: number, _x?: number) => 1 - y * y,
  },
  relu: {
    f: (x: number) => (x > 0 ? x : 0),
    df: (_y: number, x: number) => (x > 0 ? 1 : 0),
  },
  sigmoid: {
    f: (x: number) => 1 / (1 + Math.exp(-x)),
    df: (y: number, _x?: number) => y * (1 - y),
  },
  linear: {
    f: (x: number) => x,
    df: () => 1,
  },
} as const;

type HiddenActivation = ActivationName;

export class NeuralNet {
  layers: number[];
  activation: HiddenActivation;
  lr: number;
  epoch: number;
  lossHistory: number[];
  W: Matrix[];
  b: Vector[];

  constructor({
    layers,
    activation = "tanh",
    lr = 0.03,
  }: {
    layers: number[];
    activation?: HiddenActivation;
    lr?: number;
    seed?: number;
  }) {
    this.layers = layers.slice();
    this.activation = activation;
    this.lr = lr;
    this.epoch = 0;
    this.lossHistory = [];
    this.W = [];
    this.b = [];
    this.initWeights();
  }

  initWeights() {
    this.W = [];
    this.b = [];
    for (let i = 0; i < this.layers.length - 1; i += 1) {
      const fanIn = this.layers[i];
      const fanOut = this.layers[i + 1];
      const scale = Math.sqrt(2 / (fanIn + fanOut));
      const weights: Matrix = new Array(fanOut);
      for (let j = 0; j < fanOut; j += 1) {
        weights[j] = new Array(fanIn);
        for (let k = 0; k < fanIn; k += 1) {
          weights[j][k] = nrand() * scale;
        }
      }
      this.W.push(weights);
      this.b.push(new Array(fanOut).fill(0));
    }
  }

  forward(x: Vector) {
    const acts: Vector[] = [x.slice()];
    const zs: Vector[] = [];
    for (let l = 0; l < this.W.length; l += 1) {
      const isLast = l === this.W.length - 1;
      const activation = isLast
        ? Activations.tanh
        : Activations[this.activation];
      const previous = acts[l];
      const weights = this.W[l];
      const bias = this.b[l];
      const next = new Array(weights.length);
      const z = new Array(weights.length);
      for (let j = 0; j < weights.length; j += 1) {
        let sum = bias[j];
        const row = weights[j];
        for (let k = 0; k < row.length; k += 1) {
          sum += row[k] * previous[k];
        }
        z[j] = sum;
        next[j] = activation.f(sum);
      }
      acts.push(next);
      zs.push(z);
    }
    return { acts, zs };
  }

  predict(x: Vector) {
    const result = this.forward(x).acts;
    return result[result.length - 1];
  }

  trainSample(x: Vector, y: Vector) {
    const { acts, zs } = this.forward(x);
    const out = acts[acts.length - 1];
    let loss = 0;
    for (let i = 0; i < out.length; i += 1) {
      loss += (out[i] - y[i]) ** 2;
    }
    loss /= out.length;

    const layerCount = this.W.length;
    const deltas: Vector[] = new Array(layerCount);
    const outDelta = new Array(out.length);
    for (let i = 0; i < out.length; i += 1) {
      const dLoss = (2 * (out[i] - y[i])) / out.length;
      outDelta[i] = dLoss * Activations.tanh.df(out[i], zs[layerCount - 1][i]);
    }
    deltas[layerCount - 1] = outDelta;

    const hiddenActivation = Activations[this.activation];
    for (let l = layerCount - 2; l >= 0; l -= 1) {
      const nextWeights = this.W[l + 1];
      const nextDelta = deltas[l + 1];
      const a = acts[l + 1];
      const z = zs[l];
      const delta = new Array(a.length).fill(0);
      for (let j = 0; j < a.length; j += 1) {
        let sum = 0;
        for (let k = 0; k < nextWeights.length; k += 1) {
          sum += nextWeights[k][j] * nextDelta[k];
        }
        delta[j] = sum * hiddenActivation.df(a[j], z[j]);
      }
      deltas[l] = delta;
    }

    for (let l = 0; l < layerCount; l += 1) {
      const weights = this.W[l];
      const bias = this.b[l];
      const previous = acts[l];
      const delta = deltas[l];
      for (let j = 0; j < weights.length; j += 1) {
        bias[j] -= this.lr * delta[j];
        const row = weights[j];
        for (let k = 0; k < row.length; k += 1) {
          row[k] -= this.lr * delta[j] * previous[k];
        }
      }
    }

    return loss;
  }

  trainBatch(X: Vector[], Y: Vector[]) {
    let total = 0;
    for (let i = 0; i < X.length; i += 1) {
      total += this.trainSample(X[i], Y[i]);
    }
    return total / X.length;
  }

  stepEpochs(X: Vector[], Y: Vector[], n = 1) {
    const indices = X.map((_, i) => i);
    let last = 0;
    for (let e = 0; e < n; e += 1) {
      for (let i = indices.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      let total = 0;
      for (const index of indices) {
        total += this.trainSample(X[index], Y[index]);
      }
      last = total / indices.length;
      this.epoch += 1;
      this.lossHistory.push(last);
      if (this.lossHistory.length > 500) {
        this.lossHistory.shift();
      }
    }
    return last;
  }

  accuracy(X: Vector[], Y: Vector[]) {
    let correct = 0;
    for (let i = 0; i < X.length; i += 1) {
      const prediction = this.predict(X[i])[0];
      const target = Y[i][0];
      if (prediction >= 0 === target >= 0) {
        correct += 1;
      }
    }
    return correct / X.length;
  }
}

export const Datasets: Record<
  DatasetName,
  (n?: number, noise?: number) => Dataset
> = {
  xor(n = 120, noise = 0.15) {
    const X: Vector[] = [];
    const Y: Vector[] = [];
    for (let i = 0; i < n; i += 1) {
      const x = rand(-1, 1);
      const y = rand(-1, 1);
      const cls = x > 0 !== y > 0 ? 1 : -1;
      X.push([x + nrand() * noise * 0.2, y + nrand() * noise * 0.2]);
      Y.push([cls]);
    }
    return { X, Y };
  },
  circle(n = 120, noise = 0.1) {
    const X: Vector[] = [];
    const Y: Vector[] = [];
    for (let i = 0; i < n; i += 1) {
      const x = rand(-1, 1);
      const y = rand(-1, 1);
      const r = Math.sqrt(x * x + y * y);
      const cls = r < 0.55 ? 1 : -1;
      X.push([x + nrand() * noise * 0.2, y + nrand() * noise * 0.2]);
      Y.push([cls]);
    }
    return { X, Y };
  },
  spiral(n = 200, noise = 0.2) {
    const X: Vector[] = [];
    const Y: Vector[] = [];
    const half = Math.floor(n / 2);
    for (let i = 0; i < half; i += 1) {
      const r = (i / half) * 0.9;
      const t = (1.75 * i * 2 * Math.PI) / half + noise * nrand();
      X.push([r * Math.sin(t), r * Math.cos(t)]);
      Y.push([1]);
    }
    for (let i = 0; i < half; i += 1) {
      const r = (i / half) * 0.9;
      const t = (1.75 * i * 2 * Math.PI) / half + Math.PI + noise * nrand();
      X.push([r * Math.sin(t), r * Math.cos(t)]);
      Y.push([-1]);
    }
    return { X, Y };
  },
  gauss(n = 120) {
    const X: Vector[] = [];
    const Y: Vector[] = [];
    for (let i = 0; i < n / 2; i += 1) {
      X.push([0.4 + nrand() * 0.18, 0.4 + nrand() * 0.18]);
      Y.push([1]);
    }
    for (let i = 0; i < n / 2; i += 1) {
      X.push([-0.4 + nrand() * 0.18, -0.4 + nrand() * 0.18]);
      Y.push([-1]);
    }
    return { X, Y };
  },
};
