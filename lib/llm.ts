import fs from 'node:fs';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

export type GeoPoint = {
  name?: string;
  lat: number;
  lng: number;
};

export type TimeSlot = {
  activity: string;
  description: string;
  tip: string;
  location?: GeoPoint;
};

export type ItineraryDay = {
  day: number;
  theme: string;
  morning: TimeSlot;
  afternoon: TimeSlot;
  evening: TimeSlot;
};

export type Itinerary = {
  destination: string;
  duration: number;
  highlights: string[];
  days: ItineraryDay[];
};

const ANTHROPIC_MODEL = 'claude-sonnet-4-20250514';
const GEMINI_MODEL = 'gemini-2.5-flash';
// Groq exposes an OpenAI-compatible API. Free, fast inference.
// Override the model via GROQ_MODEL in .env.local if you like.
const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

let _dotenvCache: Record<string, string> | null = null;

function readDotenv(): Record<string, string> {
  if (_dotenvCache) return _dotenvCache;
  const out: Record<string, string> = {};
  try {
    const filePath = path.join(process.cwd(), '.env.local');
    const text = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      out[key] = val;
    }
  } catch {
    /* ignore */
  }
  _dotenvCache = out;
  return out;
}

function resolveKey(name: string): string | null {
  const fromEnv = process.env[name];
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv.trim();
  const file = readDotenv();
  const fromFile = file[name];
  if (fromFile && fromFile.trim().length > 0) return fromFile.trim();
  return null;
}

export type Provider = 'groq' | 'gemini' | 'anthropic';

export function activeProvider(): Provider | null {
  if (resolveKey('GROQ_API_KEY')) return 'groq';
  if (resolveKey('GEMINI_API_KEY') || resolveKey('GOOGLE_API_KEY')) return 'gemini';
  if (resolveKey('ANTHROPIC_API_KEY')) return 'anthropic';
  return null;
}

let _anthropic: Anthropic | null = null;
function getAnthropic(): Anthropic {
  if (_anthropic) return _anthropic;
  const key = resolveKey('ANTHROPIC_API_KEY');
  if (!key) throw new Error('Missing ANTHROPIC_API_KEY');
  _anthropic = new Anthropic({ apiKey: key });
  return _anthropic;
}

let _gemini: GoogleGenerativeAI | null = null;
function getGemini(): GoogleGenerativeAI {
  if (_gemini) return _gemini;
  const key = resolveKey('GEMINI_API_KEY') || resolveKey('GOOGLE_API_KEY');
  if (!key) throw new Error('Missing GEMINI_API_KEY');
  _gemini = new GoogleGenerativeAI(key);
  return _gemini;
}

export type ChatTurn = { role: 'user' | 'assistant'; content: string };

export type StreamArgs = {
  system: string;
  messages: ChatTurn[];
  onToken: (text: string) => void;
  /** Upper bound on generated tokens. Keep modest on Groq's free TPM tier. */
  maxTokens?: number;
};

// Groq's OpenAI-compatible streaming chat completions, parsed from the SSE body.
// Implemented with fetch so no extra dependency is needed.
async function streamGroq({
  system,
  messages,
  onToken,
  maxTokens,
}: StreamArgs): Promise<void> {
  const key = resolveKey('GROQ_API_KEY');
  if (!key) throw new Error('Missing GROQ_API_KEY');
  const model = resolveKey('GROQ_MODEL') || GROQ_MODEL;

  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      stream: true,
      temperature: 0.6,
      // Groq's free tier caps tokens-per-minute (~12k). Callers size this to
      // the request; fall back to a safe default that fits the free budget.
      max_tokens: maxTokens ?? 8000,
      messages: [
        { role: 'system', content: system },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  if (!res.ok || !res.body) {
    let detail = '';
    try {
      detail = await res.text();
    } catch {
      /* ignore */
    }
    throw new Error(
      `Groq API error ${res.status} ${res.statusText}${
        detail ? `: ${detail.slice(0, 300)}` : ''
      }`
    );
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // SSE: one event per line, prefixed with "data: ".
    let nl: number;
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line || !line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') return;
      try {
        const json = JSON.parse(data);
        const token: string | undefined = json?.choices?.[0]?.delta?.content;
        if (token) onToken(token);
      } catch {
        /* ignore keep-alives / partial frames */
      }
    }
  }
}

export async function streamCompletion({
  system,
  messages,
  onToken,
}: StreamArgs): Promise<void> {
  const provider = activeProvider();
  if (!provider) {
    throw new Error(
      'No LLM API key found. Add GROQ_API_KEY (free at https://console.groq.com/keys), or GEMINI_API_KEY / ANTHROPIC_API_KEY, to .env.local.'
    );
  }

  if (provider === 'groq') {
    await streamGroq({ system, messages, onToken });
    return;
  }

  if (provider === 'gemini') {
    const client = getGemini();
    const model = client.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction: system,
    });
    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
    const last = messages[messages.length - 1];
    const chat = model.startChat({ history });
    const result = await chat.sendMessageStream(last.content);
    for await (const chunk of result.stream) {
      const txt = chunk.text();
      if (txt) onToken(txt);
    }
    return;
  }

  // anthropic
  const client = getAnthropic();
  const aiStream = client.messages.stream({
    model: ANTHROPIC_MODEL,
    max_tokens: 4096,
    system,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });
  for await (const event of aiStream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      onToken(event.delta.text);
    }
  }
}
