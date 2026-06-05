'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import ChatPanel from '@/components/ChatPanel';
import ItineraryView from '@/components/ItineraryView';
import InsightsPanel from '@/components/InsightsPanel';
import LoadingItinerary from '@/components/LoadingItinerary';
import type { Itinerary } from '@/lib/llm';
import { parsePartialJson } from '@/lib/partialJson';
import { useI18n } from '@/components/I18nProvider';

const TripMap = dynamic(() => import('@/components/TripMap'), {
  ssr: false,
  loading: () => (
    <div className="rounded-3xl bg-white border border-slate-200 p-8 flex items-center justify-center min-h-[280px] shadow-sm">
      <div className="text-sm text-slate-500">Loading map…</div>
    </div>
  ),
});

export default function TripClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { t, locale } = useI18n();

  const destination = (params.get('destination') || '').trim();
  const durationRaw = Number(params.get('duration')) || 0;
  const duration = Math.max(1, Math.min(30, durationRaw || 3));
  const preferencesStr = (params.get('preferences') || '').trim();
  const preferences = preferencesStr
    ? preferencesStr.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const [streamed, setStreamed] = useState<Partial<Itinerary> | null>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(true);
  const [activeDay, setActiveDay] = useState<number | 'all'>('all');
  const fetchOnce = useRef(false);

  const runGenerate = useCallback(async () => {
    if (!destination) {
      setError('Missing destination. Head back home to plan a trip.');
      setStreaming(false);
      return;
    }
    setStreaming(true);
    setDone(false);
    setError(null);
    setStreamed(null);

    try {
      const res = await fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          duration,
          preferences: preferences.join(', '),
          locale,
        }),
      });

      if (!res.ok || !res.body) {
        const txt = await res.text().catch(() => 'Failed to generate');
        setError(txt);
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let raw = '';

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;
        raw += decoder.decode(value, { stream: true });

        const errorMatch = raw.match(/__ERROR__([\s\S]*?)__ERROR__/);
        if (errorMatch) {
          setError(errorMatch[1]);
          setStreaming(false);
          return;
        }

        const partial = parsePartialJson<Itinerary>(raw);
        if (partial) setStreamed(partial);
      }

      const final = parsePartialJson<Itinerary>(raw);
      if (final) {
        setStreamed(final);
        setDone(true);
      } else if (!error) {
        setError('Could not parse the itinerary. Please try again.');
      }
    } catch (err: any) {
      setError(err?.message || 'Generation failed');
    } finally {
      setStreaming(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination, duration, preferences.join(','), locale]);

  useEffect(() => {
    if (fetchOnce.current) return;
    fetchOnce.current = true;
    runGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasContent =
    streamed && Array.isArray(streamed.days) && streamed.days.length > 0;

  const finalizedItinerary: Itinerary | null =
    done && streamed && streamed.days
      ? ({
          destination: streamed.destination || destination,
          duration: streamed.duration || duration,
          highlights: streamed.highlights || [],
          days: streamed.days as Itinerary['days'],
        } as Itinerary)
      : null;

  const slotLabels = {
    morning: t('trip.morning'),
    afternoon: t('trip.afternoon'),
    evening: t('trip.evening'),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Action bar */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slategray hover:text-navy transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          {t('trip.back')}
        </Link>
        <div className="flex items-center gap-2">
          {!streaming && (
            <button
              onClick={runGenerate}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slategray hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10"/>
                <polyline points="1 20 1 14 7 14"/>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
              {t('trip.regenerate')}
            </button>
          )}
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            {t('trip.startOver')}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-3xl bg-white border border-red-200 p-8 text-center shadow-sm">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-navy mb-2">{t('trip.error.title')}</h2>
          <p className="text-slategray mb-6 break-words">{error}</p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={runGenerate}
              className="rounded-full bg-coral text-white px-5 py-2.5 text-sm font-semibold hover:bg-orange-600 transition-colors"
            >
              {t('trip.error.tryAgain')}
            </button>
            <Link
              href="/"
              className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-slategray hover:bg-slate-50 transition-colors"
            >
              {t('trip.error.planNew')}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            {!hasContent ? (
              <LoadingItinerary destination={destination} duration={duration} />
            ) : (
              <>
                <ItineraryView
                  data={streamed}
                  destination={destination}
                  duration={duration}
                  preferences={preferences}
                  activeDay={activeDay}
                  onSelectDay={setActiveDay}
                />
                <InsightsPanel
                  destination={destination}
                  durationDays={duration}
                  preferences={preferences}
                  itinerary={streamed}
                />
              </>
            )}
          </div>
          <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-24">
            <TripMap
              itinerary={streamed}
              activeDay={activeDay}
              slotLabels={slotLabels}
            />
            <ChatPanel
              itinerary={finalizedItinerary}
              onItineraryUpdate={(next) => {
                setStreamed(next);
                setDone(true);
              }}
              disabled={streaming || !finalizedItinerary}
            />
          </div>
        </div>
      )}
    </div>
  );
}
