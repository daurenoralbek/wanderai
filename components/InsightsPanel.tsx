'use client';

import { useMemo } from 'react';
import { useI18n } from '@/components/I18nProvider';
import type { Itinerary } from '@/lib/llm';
import {
  classifyPreferences,
  styleLabel,
  styleBlurb,
  STYLE_META,
  MODEL_VAL_ACCURACY,
} from '@/lib/tripStyleModel';
import { runTravelRules, type Advisory } from '@/lib/rulesEngine';

type L = { en: string; kk: string; ru: string };
const pick = (locale: string, m: L) =>
  (m as Record<string, string>)[locale] || m.en;

const UI = {
  title: { en: 'AI insights', kk: 'AI талдау', ru: 'AI-аналитика' },
  styleHeading: {
    en: 'Predicted trip style',
    kk: 'Болжанған сапар стилі',
    ru: 'Прогноз стиля поездки',
  },
  confidence: { en: 'confidence', kk: 'сенімділік', ru: 'уверенность' },
  noSignal: {
    en: 'Pick a few interests on the planner to get a predicted style.',
    kk: 'Стильді көру үшін жоспарлағышта бірнеше қызығушылық таңдаңыз.',
    ru: 'Выберите интересы в планировщике, чтобы увидеть стиль.',
  },
  tipsHeading: { en: 'Smart tips', kk: 'Ақылды кеңестер', ru: 'Умные советы' },
  dlTag: { en: 'Deep learning', kk: 'Терең оқыту', ru: 'Глубокое обучение' },
  ruleTag: { en: 'Rule-based', kk: 'Ереже негізді', ru: 'На основе правил' },
};

const SEV: Record<Advisory['severity'], string> = {
  warn: 'border-amber-200 bg-amber-50 text-amber-900',
  tip: 'border-sky-200 bg-sky-50 text-sky-900',
  info: 'border-slate-200 bg-slate-50 text-slate-700',
};

export default function InsightsPanel({
  destination,
  durationDays,
  preferences,
  itinerary,
}: {
  destination: string;
  durationDays: number;
  preferences: string[];
  itinerary?: Partial<Itinerary> | null;
}) {
  const { locale } = useI18n();

  const prediction = useMemo(
    () => classifyPreferences(preferences),
    [preferences]
  );

  const advisories = useMemo(
    () =>
      runTravelRules({
        destination,
        durationDays,
        preferences,
        itinerary,
        locale,
        now: new Date(),
      }),
    [destination, durationDays, preferences, itinerary, locale]
  );

  const accPct = Math.round(MODEL_VAL_ACCURACY * 100);
  const top = prediction.scores.slice(0, 3);

  return (
    <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-6">
      <h3 className="flex items-center gap-2 text-lg font-bold text-navy">
        <span>✨</span> {pick(locale, UI.title)}
      </h3>

      {/* Deep-learning component: trip-style classifier */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {pick(locale, UI.styleHeading)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 text-violet-700 text-[10px] font-semibold px-2 py-0.5">
            🧠 {pick(locale, UI.dlTag)}
          </span>
        </div>

        {prediction.hasSignal ? (
          <>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
                {STYLE_META[prediction.style].emoji}
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-navy truncate">
                  {styleLabel(prediction.style, locale)}
                </div>
                <div className="text-xs text-slate-500">
                  {styleBlurb(prediction.style, locale)}
                </div>
              </div>
              <div className="ml-auto text-right">
                <div className="text-lg font-bold text-coral leading-none">
                  {Math.round(prediction.confidence * 100)}%
                </div>
                <div className="text-[11px] text-slate-400">
                  {pick(locale, UI.confidence)}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              {top.map(({ style, score }) => (
                <div key={style} className="flex items-center gap-2 text-xs">
                  <span className="w-5 text-center">{STYLE_META[style].emoji}</span>
                  <span className="w-32 truncate text-slate-600">
                    {styleLabel(style, locale)}
                  </span>
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-coral/80"
                      style={{ width: `${Math.round(score * 100)}%` }}
                    />
                  </div>
                  <span className="w-9 text-right tabular-nums text-slate-400">
                    {Math.round(score * 100)}%
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-2.5 text-[11px] text-slate-400">
              {locale === 'kk'
                ? `Құрылғыдағы нейрожелі (MLP) · ${accPct}% валидация дәлдігі`
                : locale === 'ru'
                  ? `Нейросеть на устройстве (MLP) · точность ${accPct}%`
                  : `On-device neural network (MLP) · ${accPct}% val. accuracy`}
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm text-slate-500">{pick(locale, UI.noSignal)}</p>
        )}
      </div>

      <hr className="border-slate-100" />

      {/* Rule-based component: deterministic advisories */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {pick(locale, UI.tipsHeading)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-2 py-0.5">
            📋 {pick(locale, UI.ruleTag)}
          </span>
        </div>

        <ul className="mt-3 space-y-2">
          {advisories.map((a) => (
            <li
              key={a.id}
              className={`rounded-xl border px-3 py-2.5 ${SEV[a.severity]}`}
            >
              <div className="flex gap-2.5">
                <span className="text-base leading-5">{a.icon}</span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{a.title}</div>
                  <div className="text-xs opacity-80 mt-0.5">{a.message}</div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
