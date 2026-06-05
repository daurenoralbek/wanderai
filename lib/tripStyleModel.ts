/**
 * Trip-style classifier — the Deep Learning component.
 *
 * Pure forward-pass inference for a multi-layer perceptron (11 -> 24 -> 6)
 * whose weights were trained offline with backpropagation
 * (see scripts/train-trip-style.mjs). No external ML runtime and no model
 * download — the same code runs on the client (for the badge) and on the
 * server (to bias the itinerary prompt).
 */
import { TRIP_STYLE_WEIGHTS } from './tripStyleWeights';

// Canonical feature order — must match the trainer.
export const FEATURE_KEYS = [
  'food',
  'outdoors',
  'active',
  'petFriendly',
  'vegetarian',
  'nightlife',
  'culture',
  'indoors',
  'relaxation',
  'childFriendly',
  'vegan',
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];

// Canonical class order — must match the trainer.
export const STYLE_KEYS = [
  'adventure',
  'culture',
  'foodie',
  'relaxation',
  'nightlife',
  'family',
] as const;
export type StyleKey = (typeof STYLE_KEYS)[number];

type Localized = { en: string; kk: string; ru: string };

export const STYLE_META: Record<
  StyleKey,
  { emoji: string; label: Localized; blurb: Localized }
> = {
  adventure: {
    emoji: '🥾',
    label: { en: 'Adventure & Outdoors', kk: 'Шытырман & табиғат', ru: 'Приключения и природа' },
    blurb: {
      en: 'Trails, viewpoints and active days outside.',
      kk: 'Соқпақтар, көрікті жерлер және белсенді күндер.',
      ru: 'Тропы, смотровые площадки и активные дни на природе.',
    },
  },
  culture: {
    emoji: '🏛️',
    label: { en: 'Culture & History', kk: 'Мәдениет & тарих', ru: 'Культура и история' },
    blurb: {
      en: 'Museums, old towns and local heritage.',
      kk: 'Мұражайлар, ескі қала және жергілікті мұра.',
      ru: 'Музеи, старые города и местное наследие.',
    },
  },
  foodie: {
    emoji: '🍜',
    label: { en: 'Food & Culinary', kk: 'Ас & гастрономия', ru: 'Еда и гастрономия' },
    blurb: {
      en: 'Markets, signature dishes and great cafés.',
      kk: 'Базарлар, фирмалық тағамдар және кафелер.',
      ru: 'Рынки, фирменные блюда и хорошие кафе.',
    },
  },
  relaxation: {
    emoji: '🧘',
    label: { en: 'Relaxation & Wellness', kk: 'Демалыс & сауықтыру', ru: 'Отдых и велнес' },
    blurb: {
      en: 'Slow mornings, spas and easy strolls.',
      kk: 'Асықпайтын таңдар, спа және баяу серуен.',
      ru: 'Неспешные утра, спа и лёгкие прогулки.',
    },
  },
  nightlife: {
    emoji: '🌃',
    label: { en: 'Nightlife & Social', kk: 'Түнгі өмір & сауық', ru: 'Ночная жизнь' },
    blurb: {
      en: 'Bars, live music and late evenings.',
      kk: 'Барлар, тірі музыка және кешкі сауық.',
      ru: 'Бары, живая музыка и поздние вечера.',
    },
  },
  family: {
    emoji: '👨‍👩‍👧',
    label: { en: 'Family & Easygoing', kk: 'Отбасылық & жайлы', ru: 'Семейный' },
    blurb: {
      en: 'Kid-friendly, gentle pace and easy logistics.',
      kk: 'Балаларға ыңғайлы, жайлы қарқын.',
      ru: 'Удобно с детьми, спокойный темп.',
    },
  },
};

// Accept either a feature key ('petFriendly') or the form's English label
// ('Pet friendly') and resolve it to a feature index.
const LABEL_TO_KEY: Record<string, FeatureKey> = {
  food: 'food',
  outdoors: 'outdoors',
  active: 'active',
  'pet friendly': 'petFriendly',
  petfriendly: 'petFriendly',
  vegetarian: 'vegetarian',
  nightlife: 'nightlife',
  culture: 'culture',
  indoors: 'indoors',
  relaxation: 'relaxation',
  'child friendly': 'childFriendly',
  childfriendly: 'childFriendly',
  vegan: 'vegan',
};

export function extractFeatures(preferences: string[]): number[] {
  const x = new Array(FEATURE_KEYS.length).fill(0);
  for (const raw of preferences) {
    const norm = raw.trim().toLowerCase();
    const key = LABEL_TO_KEY[norm];
    if (!key) continue;
    const idx = FEATURE_KEYS.indexOf(key);
    if (idx !== -1) x[idx] = 1;
  }
  return x;
}

export type TripStylePrediction = {
  style: StyleKey;
  confidence: number; // probability of the top class, 0..1
  scores: { style: StyleKey; score: number }[]; // sorted desc
  hasSignal: boolean; // false when no preferences were provided
};

function forward(x: number[]): number[] {
  const w = TRIP_STYLE_WEIGHTS;
  const a1 = new Array(w.hiddenDim);
  for (let j = 0; j < w.hiddenDim; j++) {
    let s = w.b1[j];
    const row = w.w1[j];
    for (let i = 0; i < w.inputDim; i++) s += row[i] * x[i];
    a1[j] = s > 0 ? s : 0; // ReLU
  }
  const z2 = new Array(w.outputDim);
  let max = -Infinity;
  for (let k = 0; k < w.outputDim; k++) {
    let s = w.b2[k];
    const row = w.w2[k];
    for (let j = 0; j < w.hiddenDim; j++) s += row[j] * a1[j];
    z2[k] = s;
    if (s > max) max = s;
  }
  let sum = 0;
  const p = new Array(w.outputDim);
  for (let k = 0; k < w.outputDim; k++) {
    p[k] = Math.exp(z2[k] - max);
    sum += p[k];
  }
  for (let k = 0; k < w.outputDim; k++) p[k] /= sum;
  return p;
}

/** Run the neural net over a feature vector. */
export function predictTripStyle(features: number[]): TripStylePrediction {
  const hasSignal = features.some((v) => v !== 0);
  const probs = forward(features);
  const scores = probs
    .map((score, k) => ({ style: STYLE_KEYS[k], score }))
    .sort((a, b) => b.score - a.score);
  return {
    style: scores[0].style,
    confidence: scores[0].score,
    scores,
    hasSignal,
  };
}

/** Convenience: classify directly from the form's preference labels. */
export function classifyPreferences(preferences: string[]): TripStylePrediction {
  return predictTripStyle(extractFeatures(preferences));
}

export function styleLabel(style: StyleKey, locale: string): string {
  const m = STYLE_META[style].label;
  return (m as Record<string, string>)[locale] || m.en;
}

export function styleBlurb(style: StyleKey, locale: string): string {
  const m = STYLE_META[style].blurb;
  return (m as Record<string, string>)[locale] || m.en;
}

/** Trained validation accuracy, surfaced in the UI for transparency. */
export const MODEL_VAL_ACCURACY = TRIP_STYLE_WEIGHTS.valAccuracy;
