import { NextRequest } from 'next/server';
import { streamCompletion } from '@/lib/llm';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  kk: 'Kazakh',
  ru: 'Russian',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  pt: 'Portuguese',
  tr: 'Turkish',
  zh: 'Chinese',
  ja: 'Japanese',
  ko: 'Korean',
  ar: 'Arabic',
};

function systemPrompt(locale: string) {
  const lang = LANGUAGE_NAMES[locale] || 'English';
  return `You are an expert travel planner with deep knowledge of destinations worldwide, including Central Asia (Kazakhstan, Uzbekistan, Kyrgyzstan, Tajikistan, Turkmenistan).

Generate detailed, practical, and inspiring travel itineraries. For each location, you MUST provide accurate latitude/longitude coordinates so they can be plotted on a map.

Write ALL human-readable text (activity names, descriptions, tips, themes, highlights) in ${lang}. Use proper local-language names for places where appropriate. Keep proper nouns in their original script when natural.

Respond with valid JSON only. Do not include any text outside the JSON object. Do not wrap the JSON in markdown code fences.`;
}

function buildUserPrompt(
  destination: string,
  duration: number,
  preferences: string,
  locale: string
) {
  const lang = LANGUAGE_NAMES[locale] || 'English';
  const prefs =
    preferences && preferences.trim().length > 0
      ? preferences
      : 'general sightseeing';
  return `Create a ${duration}-day itinerary for ${destination}.
The traveler is interested in: ${prefs}.
Write everything in ${lang}.

Return ONLY a JSON object in this exact format:
{
  "destination": string,
  "duration": number,
  "highlights": string[],
  "days": [
    {
      "day": number,
      "theme": string,
      "morning":   { "activity": string, "description": string, "tip": string, "location": { "name": string, "lat": number, "lng": number } },
      "afternoon": { "activity": string, "description": string, "tip": string, "location": { "name": string, "lat": number, "lng": number } },
      "evening":   { "activity": string, "description": string, "tip": string, "location": { "name": string, "lat": number, "lng": number } }
    }
  ]
}

Rules:
- "highlights" should be 4-6 short bullet phrases capturing the trip's vibe.
- "theme" for each day should be a short title.
- "description" should be 2-3 sentences, evocative and practical.
- "tip" should be one short insider tip.
- "location.name" is the venue/landmark name in ${lang}. "lat" and "lng" must be real coordinates (decimal degrees, WGS84) for that specific venue. Accurate to within a few hundred meters.
- Ensure days array has exactly ${duration} entries numbered 1 through ${duration}.
- Output valid JSON only. No markdown, no commentary.`;
}

export async function POST(req: NextRequest) {
  let body: {
    destination?: string;
    duration?: number;
    preferences?: string;
    locale?: string;
  };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const destination = (body.destination || '').toString().trim();
  const duration = Math.max(1, Math.min(30, Number(body.duration) || 0));
  const preferences = (body.preferences || '').toString().trim();
  const locale = (body.locale || 'en').toString().trim().slice(0, 5);

  if (!destination || !duration) {
    return new Response(
      JSON.stringify({ error: 'destination and duration are required' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        await streamCompletion({
          system: systemPrompt(locale),
          messages: [
            {
              role: 'user',
              content: buildUserPrompt(destination, duration, preferences, locale),
            },
          ],
          onToken: (txt) => controller.enqueue(encoder.encode(txt)),
        });
        controller.close();
      } catch (err: any) {
        const msg = err?.message || 'Generation failed';
        controller.enqueue(encoder.encode(`\n\n__ERROR__${msg}__ERROR__`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}
