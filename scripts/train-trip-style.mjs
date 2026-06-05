/**
 * Offline trainer for the trip-style classifier (Deep Learning component).
 *
 * Trains a small multi-layer perceptron (11 -> 16 -> 6) with backpropagation
 * on a curated, programmatically-generated dataset, then writes the learned
 * weights to ../lib/tripStyleWeights.ts so the app can run pure forward-pass
 * inference on both the client and the server (no runtime model download).
 *
 * Run:  node scripts/train-trip-style.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---- canonical feature + class order (keep in sync with lib/tripStyleModel.ts) ----
// features: food, outdoors, active, petFriendly, vegetarian, nightlife,
//           culture, indoors, relaxation, childFriendly, vegan
const INPUT_DIM = 11;
const HIDDEN_DIM = 24;
// classes: adventure, culture, foodie, relaxation, nightlife, family
const OUTPUT_DIM = 6;

// P(feature is ON | class) — the "signature" of each travel style.
// Rows = classes (in class order), cols = features (in feature order).
const PROTOTYPES = [
  // food out  act  pet  veg  night cult ind  relax child vegan
  [0.25, 0.92, 0.88, 0.12, 0.08, 0.10, 0.15, 0.05, 0.08, 0.10, 0.05], // adventure
  [0.25, 0.18, 0.10, 0.08, 0.12, 0.10, 0.93, 0.45, 0.15, 0.12, 0.08], // culture
  [0.96, 0.12, 0.08, 0.08, 0.35, 0.25, 0.20, 0.18, 0.15, 0.10, 0.30], // foodie
  [0.22, 0.20, 0.08, 0.30, 0.15, 0.08, 0.15, 0.40, 0.93, 0.18, 0.12], // relaxation
  [0.35, 0.12, 0.30, 0.08, 0.12, 0.95, 0.15, 0.15, 0.12, 0.04, 0.08], // nightlife
  [0.28, 0.30, 0.20, 0.45, 0.15, 0.04, 0.22, 0.30, 0.40, 0.94, 0.10], // family
];

// ---- deterministic RNG so re-runs produce identical weights ----
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20240607);
function gaussian() {
  // Box-Muller
  let u = 0, v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ---- synthetic dataset ----
function makeSample() {
  const y = Math.floor(rand() * OUTPUT_DIM);
  const proto = PROTOTYPES[y];
  const x = new Array(INPUT_DIM);
  for (let i = 0; i < INPUT_DIM; i++) {
    x[i] = rand() < proto[i] ? 1 : 0;
  }
  // make sure the sample isn't entirely empty (ambiguous) — force the
  // strongest signature feature on so each class stays learnable.
  if (x.every((v) => v === 0)) {
    let best = 0;
    for (let i = 1; i < INPUT_DIM; i++) if (proto[i] > proto[best]) best = i;
    x[best] = 1;
  }
  return { x, y };
}

const N_TRAIN = 6000;
const N_VAL = 1200;
const train = Array.from({ length: N_TRAIN }, makeSample);
const val = Array.from({ length: N_VAL }, makeSample);

// ---- model params (He initialization) ----
const sd1 = Math.sqrt(2 / INPUT_DIM);
const sd2 = Math.sqrt(2 / HIDDEN_DIM);
const W1 = Array.from({ length: HIDDEN_DIM }, () =>
  Array.from({ length: INPUT_DIM }, () => gaussian() * sd1)
);
const b1 = new Array(HIDDEN_DIM).fill(0);
const W2 = Array.from({ length: OUTPUT_DIM }, () =>
  Array.from({ length: HIDDEN_DIM }, () => gaussian() * sd2)
);
const b2 = new Array(OUTPUT_DIM).fill(0);

function forward(x) {
  const z1 = new Array(HIDDEN_DIM);
  const a1 = new Array(HIDDEN_DIM);
  for (let j = 0; j < HIDDEN_DIM; j++) {
    let s = b1[j];
    for (let i = 0; i < INPUT_DIM; i++) s += W1[j][i] * x[i];
    z1[j] = s;
    a1[j] = s > 0 ? s : 0; // ReLU
  }
  const z2 = new Array(OUTPUT_DIM);
  let max = -Infinity;
  for (let k = 0; k < OUTPUT_DIM; k++) {
    let s = b2[k];
    for (let j = 0; j < HIDDEN_DIM; j++) s += W2[k][j] * a1[j];
    z2[k] = s;
    if (s > max) max = s;
  }
  let sum = 0;
  const p = new Array(OUTPUT_DIM);
  for (let k = 0; k < OUTPUT_DIM; k++) {
    p[k] = Math.exp(z2[k] - max);
    sum += p[k];
  }
  for (let k = 0; k < OUTPUT_DIM; k++) p[k] /= sum;
  return { z1, a1, p };
}

function accuracy(set) {
  let ok = 0;
  for (const { x, y } of set) {
    const { p } = forward(x);
    let arg = 0;
    for (let k = 1; k < OUTPUT_DIM; k++) if (p[k] > p[arg]) arg = k;
    if (arg === y) ok++;
  }
  return ok / set.length;
}

// ---- training loop: mini-batch SGD on cross-entropy ----
const EPOCHS = 140;
const BATCH = 64;
const LR0 = 0.2;

for (let epoch = 0; epoch < EPOCHS; epoch++) {
  // shuffle
  for (let i = train.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [train[i], train[j]] = [train[j], train[i]];
  }
  const lr = LR0 * (1 - epoch / (EPOCHS * 1.4)); // gentle decay

  for (let start = 0; start < train.length; start += BATCH) {
    const batch = train.slice(start, start + BATCH);
    // grad accumulators
    const gW1 = W1.map((r) => r.map(() => 0));
    const gb1 = new Array(HIDDEN_DIM).fill(0);
    const gW2 = W2.map((r) => r.map(() => 0));
    const gb2 = new Array(OUTPUT_DIM).fill(0);

    for (const { x, y } of batch) {
      const { z1, a1, p } = forward(x);
      const dz2 = p.slice();
      dz2[y] -= 1; // softmax + cross-entropy gradient
      for (let k = 0; k < OUTPUT_DIM; k++) {
        gb2[k] += dz2[k];
        for (let j = 0; j < HIDDEN_DIM; j++) gW2[k][j] += dz2[k] * a1[j];
      }
      const dz1 = new Array(HIDDEN_DIM);
      for (let j = 0; j < HIDDEN_DIM; j++) {
        let da = 0;
        for (let k = 0; k < OUTPUT_DIM; k++) da += W2[k][j] * dz2[k];
        dz1[j] = z1[j] > 0 ? da : 0; // ReLU'
        gb1[j] += dz1[j];
        for (let i = 0; i < INPUT_DIM; i++) gW1[j][i] += dz1[j] * x[i];
      }
    }

    const scale = lr / batch.length;
    for (let k = 0; k < OUTPUT_DIM; k++) {
      b2[k] -= scale * gb2[k];
      for (let j = 0; j < HIDDEN_DIM; j++) W2[k][j] -= scale * gW2[k][j];
    }
    for (let j = 0; j < HIDDEN_DIM; j++) {
      b1[j] -= scale * gb1[j];
      for (let i = 0; i < INPUT_DIM; i++) W1[j][i] -= scale * gW1[j][i];
    }
  }
}

const trainAcc = accuracy(train);
const valAcc = accuracy(val);
console.log(`train acc=${trainAcc.toFixed(3)}  val acc=${valAcc.toFixed(3)}`);

// ---- serialize ----
const round = (n) => Math.round(n * 1e5) / 1e5;
const r1 = (a) => a.map(round);
const r2 = (m) => m.map(r1);

const payload = {
  inputDim: INPUT_DIM,
  hiddenDim: HIDDEN_DIM,
  outputDim: OUTPUT_DIM,
  w1: r2(W1),
  b1: r1(b1),
  w2: r2(W2),
  b2: r1(b2),
  valAccuracy: round(valAcc),
};

const out = `// AUTO-GENERATED by scripts/train-trip-style.mjs — do not edit by hand.
// Trip-style MLP (${INPUT_DIM} -> ${HIDDEN_DIM} -> ${OUTPUT_DIM}) trained with
// backpropagation on a curated synthetic dataset. Re-generate with:
//   node scripts/train-trip-style.mjs
export const TRIP_STYLE_WEIGHTS = ${JSON.stringify(payload, null, 2)} as const;
`;

const target = path.join(__dirname, '..', 'lib', 'tripStyleWeights.ts');
fs.writeFileSync(target, out, 'utf8');
console.log(`wrote ${path.relative(path.join(__dirname, '..'), target)}`);
