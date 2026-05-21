'use client';

import { useEffect, useRef, useState } from 'react';
import type { Itinerary } from '@/lib/llm';
import { parsePartialJson } from '@/lib/partialJson';
import { useI18n } from '@/components/I18nProvider';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

function extractItineraryFromResponse(text: string): {
  itinerary: Itinerary | null;
} {
  const openTag = '<ITINERARY_JSON>';
  const closeTag = '</ITINERARY_JSON>';
  const openIdx = text.indexOf(openTag);
  if (openIdx === -1) return { itinerary: null };
  const startJson = openIdx + openTag.length;
  const closeIdx = text.indexOf(closeTag, startJson);
  const jsonSlice =
    closeIdx === -1 ? text.slice(startJson) : text.slice(startJson, closeIdx);
  const itinerary = parsePartialJson<Itinerary>(jsonSlice);
  return { itinerary };
}

function stripItineraryBlock(text: string, fallback: string): string {
  const openTag = '<ITINERARY_JSON>';
  const closeTag = '</ITINERARY_JSON>';
  const openIdx = text.indexOf(openTag);
  if (openIdx === -1) return text.trim();
  const closeIdx = text.indexOf(closeTag, openIdx);
  if (closeIdx === -1) {
    const before = text.slice(0, openIdx).trim();
    return before ? before : fallback;
  }
  const before = text.slice(0, openIdx).trim();
  const after = text.slice(closeIdx + closeTag.length).trim();
  return [before, after].filter(Boolean).join('\n\n').trim() || fallback;
}

export default function ChatPanel({
  itinerary,
  onItineraryUpdate,
  disabled,
}: {
  itinerary: Itinerary | null;
  onItineraryUpdate: (next: Itinerary) => void;
  disabled?: boolean;
}) {
  const { t, locale } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || streaming || disabled || !itinerary) return;

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: text },
      { role: 'assistant', content: '' },
    ]);
    const historyForApi = messages;
    setInput('');
    setStreaming(true);

    try {
      const res = await fetch('/api/refine-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itinerary,
          message: text,
          history: historyForApi,
          locale,
        }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => 'Refinement failed');
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = {
            role: 'assistant',
            content: errText,
          };
          return copy;
        });
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let raw = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        raw += decoder.decode(value, { stream: true });

        const errorMatch = raw.match(/__ERROR__([\s\S]*?)__ERROR__/);
        if (errorMatch) {
          setMessages((prev) => {
            const copy = [...prev];
            copy[copy.length - 1] = {
              role: 'assistant',
              content: errorMatch[1],
            };
            return copy;
          });
          return;
        }

        const { itinerary: streamedItin } =
          extractItineraryFromResponse(raw);
        if (streamedItin && streamedItin.days && streamedItin.days.length > 0) {
          onItineraryUpdate(streamedItin);
        }

        const visible = stripItineraryBlock(raw, '…');
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = {
            role: 'assistant',
            content: visible,
          };
          return copy;
        });
      }

      const { itinerary: finalItin } = extractItineraryFromResponse(raw);
      if (finalItin && finalItin.days && finalItin.days.length > 0) {
        onItineraryUpdate(finalItin);
      }
      const finalVisible = stripItineraryBlock(raw, '✓');
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: 'assistant', content: finalVisible };
        return copy;
      });
    } catch (err: any) {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: 'assistant',
          content: err?.message || 'Network error.',
        };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  };

  const isDisabled = disabled || !itinerary;

  return (
    <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[520px] lg:h-[600px]">
      <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-coral/10 text-coral">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-navy">{t('chat.title')}</h3>
            <p className="text-xs text-slate-500">{t('chat.subtitle')}</p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-500 leading-relaxed">
              {t('chat.suggestions.intro')}
            </p>
            {[
              t('chat.suggestion.day2'),
              t('chat.suggestion.veg'),
              t('chat.suggestion.sideTrip'),
              t('chat.suggestion.pack'),
            ].map((s) => (
              <button
                key={s}
                disabled={isDisabled}
                onClick={() => setInput(s)}
                className="block w-full text-left text-sm rounded-xl border border-slate-200 px-3 py-2.5 text-slategray hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-navy text-white rounded-br-md'
                  : 'bg-slate-100 text-slategray rounded-bl-md'
              }`}
            >
              {m.content ? (
                m.content
              ) : (
                <span className="inline-flex items-center gap-1">
                  <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-slate-400" />
                  <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-slate-400" />
                  <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-slate-400" />
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSend}
        className="px-4 py-3 border-t border-slate-200 bg-white"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('chat.placeholder')}
            disabled={isDisabled || streaming}
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 disabled:bg-slate-50 disabled:cursor-not-allowed transition-all"
          />
          <button
            type="submit"
            disabled={isDisabled || streaming || !input.trim()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-coral text-white hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Send"
          >
            {streaming ? (
              <span className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
