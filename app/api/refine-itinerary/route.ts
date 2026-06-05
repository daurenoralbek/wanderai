import { NextRequest } from 'next/server';
import { streamCompletion, type ChatTurn } from '@/lib/llm';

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
  return `You are an expert travel planner helping a traveler refine an existing itinerary. Always respond in ${lang}.

You may either:

1) If the user asks to change the itinerary, return an updated full itinerary as JSON in the exact same schema as the input, optionally followed by a short natural-language note.
2) If the user is asking a question that doesn't require changing the itinerary, reply conversationally in plain text in ${lang}.

When returning an updated itinerary, output it inside this exact delimiter block:

<ITINERARY_JSON>
{ ...updated itinerary JSON... }
</ITINERARY_JSON>

After the closing tag you may add a brief friendly comment (1-2 sentences) in ${lang} explaining what changed. Do not wrap the JSON in markdown code fences. Always preserve the schema, INCLUDING the "location" objects with accurate lat/lng for every time slot:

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

Keep the same "destination" and "duration" unless the user explicitly asks to change them. Update lat/lng coordinates whenever you change the venue.`;
}

export async function POST(req: NextRequest) {
  let body: {
    itinerary?: unknown;
    message?: string;
    history?: ChatTurn[];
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

  const message = (body.message || '').toString().trim();
  const itinerary = body.itinerary;
  const locale = (body.locale || 'en').toString().trim().slice(0, 5);

  if (!message || !itinerary) {
    return new Response(
      JSON.stringify({ error: 'message and itinerary are required' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const historyMessages: ChatTurn[] = (body.history || [])
    .filter(
      (t) =>
        t &&
        (t.role === 'user' || t.role === 'assistant') &&
        typeof t.content === 'string' &&
        t.content.trim().length > 0
    )
    .slice(-10)
    .map((t) => ({ role: t.role, content: t.content }));

  const initialUserMessage: ChatTurn = {
    role: 'user',
    content: `Here is the current itinerary you previously generated:\n\n${JSON.stringify(
      itinerary,
      null,
      2
    )}\n\nThe traveler will now ask questions or request changes. Respond per your instructions.`,
  };

  const finalUserMessage: ChatTurn = { role: 'user', content: message };

  const messages: ChatTurn[] = [
    initialUserMessage,
    ...historyMessages,
    finalUserMessage,
  ];

  // The refinement prompt carries the whole itinerary back to the model, so
  // size the reply to the remaining free-tier budget (~12k tokens/min): rough
  // input estimate ≈ chars/4, then leave the rest (capped) for the answer.
  const estInputTokens = Math.ceil(JSON.stringify(itinerary).length / 4) + 400;
  const refineMaxTokens = Math.max(1024, Math.min(8000, 10800 - estInputTokens));

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        await streamCompletion({
          system: systemPrompt(locale),
          messages,
          maxTokens: refineMaxTokens,
          onToken: (txt) => controller.enqueue(encoder.encode(txt)),
        });
        controller.close();
      } catch (err: any) {
        const msg = err?.message || 'Refinement failed';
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
