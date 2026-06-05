# WanderAI: Four AI Paradigms in Action

## Executive Summary

**WanderAI** is an AI-powered travel planner that deliberately combines **four complementary AI approaches** to deliver personalized, intelligent itineraries. This presentation demonstrates how each paradigm contributes unique value to the system.

---

## 1. Large Language Model (LLM) + Generative AI

### What It Does
- **Generates** novel, structured day-by-day travel itineraries as JSON
- **Streams** real-time responses via chat interface
- **Adapts** plans based on user refinement requests
- **Supports** 13 languages end-to-end

### Technology Stack
- **Primary**: Groq (`llama-3.3-70b-versatile`) — free, fast inference
- **Fallbacks**: Gemini 2.5-flash, Claude Sonnet 4
- **API**: OpenAI-compatible streaming (no SDK bloat)
- **Rate Limiting**: ~12k tokens/minute on free tier

### Code Architecture
**File**: `lib/llm.ts`

```typescript
// Three-tier provider fallback:
export function activeProvider(): Provider | null {
  if (resolveKey('GROQ_API_KEY')) return 'groq';      // Primary
  if (resolveKey('GEMINI_API_KEY')) return 'gemini';  // Fallback 1
  if (resolveKey('ANTHROPIC_API_KEY')) return 'anthropic'; // Fallback 2
  return null;
}

// Streaming callback pattern — tokens arrive as they're generated
export type StreamArgs = {
  system: string;
  messages: ChatTurn[];
  onToken: (text: string) => void;
  maxTokens?: number;
};
```

### Example: Itinerary Generation
**Route**: `app/api/generate-itinerary/route.ts`

1. User submits: destination, duration, preferences, language
2. System extracts **trip style** via deep learning (see section 3)
3. LLM constructs a system prompt that:
   - Specifies itinerary format (JSON structure)
   - Injects trip-style bias ("this is a **Foodie** trip")
   - Injects rule-based advisories (weather, seasonal notes)
4. Streams JSON back to client (partial JSON parsing handles incomplete objects)
5. Client renders each day as it arrives

### Why This Matters
- **Novel generation**: Each itinerary is unique, never seen in training
- **Real-time feedback**: Users see results instantly, not after a full request
- **Explainability**: System prompt visible in network tab; users understand why their trip looks like it does

---

## 2. Deep Learning: Multi-Layer Perceptron (MLP)

### What It Does
- **Classifies** user preferences into 6 trip styles (Adventure, Culture, Foodie, Relaxation, Nightlife, Family)
- **Runs** in pure NumPy forward-pass on client and server (no external ML runtime)
- **Predicts** with 11→24→6 architecture trained offline via backpropagation
- **Serves** as explicit signal to bias the LLM prompt

### Architecture

```
Input Layer (11 features)
    ↓
Hidden Layer (24 units, ReLU)
    ↓
Output Layer (6 units, Softmax)
    ↓
Classification + Confidence
```

### Features
User preferences are encoded as binary flags:
```typescript
// lib/tripStyleModel.ts
export const FEATURE_KEYS = [
  'food', 'outdoors', 'active', 'petFriendly', 'vegetarian',
  'nightlife', 'culture', 'indoors', 'relaxation',
  'childFriendly', 'vegan'
] as const;
```

### Inference Pipeline

```typescript
// Forward pass: 11 → 24 (ReLU) → 6 (Softmax)
function forward(x: number[]): number[] {
  const w = TRIP_STYLE_WEIGHTS;
  
  // Hidden layer: z1 = ReLU(w1 · x + b1)
  const a1 = new Array(w.hiddenDim);
  for (let j = 0; j < w.hiddenDim; j++) {
    let s = w.b1[j];
    for (let i = 0; i < w.inputDim; i++) 
      s += w.w1[j][i] * x[i];
    a1[j] = s > 0 ? s : 0; // ReLU
  }
  
  // Output layer: p = Softmax(w2 · a1 + b2)
  const z2 = new Array(w.outputDim);
  let max = -Infinity;
  for (let k = 0; k < w.outputDim; k++) {
    let s = w.b2[k];
    for (let j = 0; j < w.hiddenDim; j++) 
      s += w.w2[k][j] * a1[j];
    z2[k] = s;
    if (s > max) max = s;
  }
  
  // Numerically stable softmax
  let sum = 0;
  const p = new Array(w.outputDim);
  for (let k = 0; k < w.outputDim; k++) {
    p[k] = Math.exp(z2[k] - max);
    sum += p[k];
  }
  for (let k = 0; k < w.outputDim; k++) 
    p[k] /= sum;
  return p;
}
```

### Training
**File**: `scripts/train-trip-style.mjs`

Offline script (runs locally, weights stored in `lib/tripStyleWeights.ts`):
```bash
node scripts/train-trip-style.mjs
```

- Collects labeled training data (user preferences → trip style)
- Backpropagation with gradient descent
- Saves weights (frozen at deploy time, no runtime retraining)
- Reports validation accuracy

### Why This Matters
- **Low latency**: Pure forward-pass, no model download or external API
- **Explainability**: Classification scores shown to user in "AI Insights" panel
- **Deterministic**: Same features → same prediction (no randomness)
- **Portable**: Runs on Vercel free tier (no GPU needed)

---

## 3. Rule-Based System: Expert-System Engine

### What It Does
- **Deterministic** IF-THEN logic: given the same destination, date, preferences → same advisories
- **No learning**: hand-authored rules based on domain knowledge (packing, safety, dietary needs, timing)
- **Complements** LLM and deep learning with hard constraints

### Knowledge Base

```typescript
// lib/rulesEngine.ts
const SOUTHERN = ['australia', 'sydney', 'new zealand', 'argentina', ...];
const TROPICAL = ['singapore', 'bali', 'thailand', 'vietnam', ...];
const CONTINENTAL = ['kazakhstan', 'almaty', 'russia', 'beijing', ...];
```

### Rule Categories

#### Season Rules
```
IF destination ∈ TROPICAL AND month ∈ [6, 7, 8, 9]
  THEN warn("Monsoon season")
```

#### Dietary Rules
```
IF preferences contains "vegan" OR "vegetarian"
  AND destination = "Central Asia"
  THEN warn("Limited vegan options; plan ahead")
```

#### Activity Pacing Rules
```
IF duration < 3 days
  AND preferences contains "active"
  THEN tip("Prioritize 1–2 signature hikes; skip rest days")
```

#### Safety/Logistic Rules
```
IF destination = "remote mountain"
  AND preferences contains "pet-friendly"
  THEN warn("Pet transport difficult in high altitude")
```

#### Weather Rules
```
IF destination ∈ CONTINENTAL
  AND month ∈ [11, 12, 1, 2]
  THEN warn("Freezing temperatures; pack thermal gear")
```

### Advisory Output
```typescript
export type Advisory = {
  id: string;
  severity: 'info' | 'tip' | 'warn';    // UX priority
  icon: string;                          // emoji
  title: string;
  message: string;
};
```

### Integration
**File**: `components/InsightsPanel.tsx`

Displays both:
1. **Deep-learning output** (trip style badge + confidence)
2. **Rule-based output** (advisories as collapsible cards)

### Why This Matters
- **Predictability**: Users trust rules; developers can audit them
- **Domain knowledge**: Captures travel expertise (gear, seasons, cuisine)
- **Fail-safe**: Continues functioning if LLM or DL fails
- **Efficiency**: No API calls; runs instantly on client

---

## 4. Integration: How It All Works Together

### Data Flow Diagram
```
User Input (destination, duration, preferences, language)
    ↓
[DEEP LEARNING] Trip-style classifier
    ├─ Predicts: Adventure / Culture / Foodie / Relaxation / Nightlife / Family
    ├─ Confidence score (used to bias LLM)
    └─ Shown in UI
    ↓
[RULE-BASED] Advisory engine
    ├─ Inspects destination, date, duration
    ├─ Fires IF-THEN rules
    ├─ Produces: packing, safety, dietary, timing tips
    └─ Shown in UI
    ↓
[LLM] Generative itinerary
    ├─ System prompt includes:
    │   - Trip style ("Foodie biases markets, street food")
    │   - Rules ("Pack thermal gear; avoid this region in Nov")
    │   - Destination context
    │   - Language preference
    ├─ Generates structured JSON (day-by-day itinerary)
    └─ Streams to user in real-time
    ↓
User refines via chat
    ↓
[LLM] Regenerates sections (same flow)
```

### Example: Tokyo 3-day Food Trip

**Input**:
- Destination: Tokyo
- Duration: 3 days
- Preferences: ["food", "outdoors", "nightlife"]
- Language: English

**Deep Learning Output**:
```
Trip Style: Foodie (confidence: 0.72)
Runners-up: Nightlife (0.18), Culture (0.10)
```

**Rule-Based Output** (advisories):
```
1. ℹ️ Info: "Japan uses 🥢; learn basic etiquette"
2. 💡 Tip: "3-day trip — prioritize Shibuya, Ginza, Harajuku"
3. 💡 Tip: "Monsoon season (July–Sept); pack umbrella"
4. ⚠️ Warn: "Restaurant reservations fill 2+ weeks ahead"
```

**LLM Output** (itinerary, shaped by above):
```json
{
  "destination": "Tokyo",
  "duration": 3,
  "days": [
    {
      "day": 1,
      "theme": "Food Markets & Street Eats",
      "morning": {
        "activity": "Tsukiji Outer Market",
        "description": "Fresh sushi, tamago rolls, grilled scallops...",
        "location": { "lat": 35.6628, "lng": 139.7754 }
      },
      "afternoon": { ... },
      "evening": { ... }
    },
    ...
  ]
}
```

---

## 5. Technical Rationale: Why Four Paradigms?

| Paradigm | Strength | Limitation | Role in WanderAI |
|----------|----------|-----------|------------------|
| **LLM** | Novel, adaptive, context-rich | Hallucinations, cost, latency | Personalized itinerary generation |
| **Deep Learning** | Pattern recognition, fast, portable | Requires labeled data, black-box | Trip-style classification for prompt bias |
| **Rule-Based** | Deterministic, explainable, trustworthy | Rigid, doesn't scale to edge cases | Travel domain expertise (safety, packing) |
| **Human (implied)** | Ground truth, creativity | Doesn't scale | Training data source for DL |

### Why Not Just One?
- **LLM alone**: Would hallucinate itineraries; can't inject hard constraints reliably
- **DL alone**: Lacks generative ability; only classifies, doesn't create
- **Rules alone**: Can't adapt; no creativity; maintenance burden
- **All together**: Each compensates for the others' weakness

---

## 6. Deployment & Performance

### Client-Side ML
- **Trip-style classifier**: 11→24→6 network, ~2KB weights
- **No download** of external model files
- **Fast inference**: <1ms per prediction
- **Privacy**: Runs fully in browser (no data sent to ML API)

### Server-Side
- **LLM calls**: Groq free tier (12k tokens/min shared pool)
- **Streaming**: Responses feel instant (token-by-token feedback)
- **Fallback chain**: Groq → Gemini → Anthropic (automatic if one fails)

### Free-Tier Constraints Handled
- `maxTokens: 8000` (default, per-request cap)
- Temperature `0.6` (creative but not chaotic)
- Context pruning (keeps last 5 chat turns for memory)

---

## 7. Extensibility & Retraining

### Updating the Deep-Learning Model
1. Collect new user feedback (real trip styles vs. predicted)
2. Add to training data in `scripts/train-trip-style.mjs`
3. Run trainer:
   ```bash
   node scripts/train-trip-style.mjs
   ```
4. Weights auto-update in `lib/tripStyleWeights.ts`
5. Redeploy (weights baked into bundle)

### Adding New Rules
1. Edit `lib/rulesEngine.ts`
2. Add rule (geolocation, season, dietary, activity level)
3. Test locally
4. Deploy (no model retraining needed)

### Swapping LLM Provider
```typescript
// Already supported via env vars:
GROQ_API_KEY=xxx npm run dev       # Default
GEMINI_API_KEY=yyy npm run dev     # Falls back
ANTHROPIC_API_KEY=zzz npm run dev  # Falls back
```

---

## 8. Key Files Reference

| File | Paradigm | Purpose |
|------|----------|---------|
| `lib/llm.ts` | LLM + Generative AI | Unified streaming client (Groq/Gemini/Anthropic) |
| `app/api/generate-itinerary/route.ts` | LLM | Creates initial itinerary |
| `app/api/refine-itinerary/route.ts` | LLM | Refines itinerary via chat |
| `lib/tripStyleModel.ts` | Deep Learning | MLP forward-pass inference |
| `lib/tripStyleWeights.ts` | Deep Learning | Trained weights (frozen) |
| `scripts/train-trip-style.mjs` | Deep Learning | Offline trainer (backprop) |
| `lib/rulesEngine.ts` | Rule-Based | IF-THEN advisory logic |
| `components/InsightsPanel.tsx` | All | Displays DL + rule-based outputs to user |

---

## 9. Conclusion

**WanderAI** demonstrates that **AI isn't one-size-fits-all**. By combining:
- **LLMs** for creativity and personalization
- **Deep learning** for fast, portable classification
- **Rules** for trust and domain expertise
- **Streaming** for real-time UX

...we create an intelligent travel planner that is **fast**, **explainable**, **trustworthy**, and **personalized**. Each paradigm reinforces the others, and together they exceed what any single approach could deliver alone.

---

## Quick Start (For Evaluators)

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Add API key (free tier: https://console.groq.com/keys)
# Edit .env.local: add GROQ_API_KEY=xxxxx

# Run locally
npm run dev

# Visit http://localhost:3000
# Create a trip and observe:
# 1. Trip-style badge (Deep Learning)
# 2. AI Insights panel (Rules + DL)
# 3. Streaming itinerary (LLM)
# 4. Refine chat (LLM + streaming)

# To retrain the classifier (optional):
node scripts/train-trip-style.mjs
```

---

*Last Updated: 2026-06-05*
