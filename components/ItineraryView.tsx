'use client';

import type { Itinerary, TimeSlot } from '@/lib/llm';
import { useI18n } from '@/components/I18nProvider';

function SlotCard({
  label,
  slot,
  icon,
}: {
  label: string;
  slot?: Partial<TimeSlot>;
  icon: string;
}) {
  const activity = slot?.activity || '';
  const description = slot?.description || '';
  const tip = slot?.tip || '';
  const locName = slot?.location?.name;
  const { t } = useI18n();

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 hover:border-slate-300 transition-colors">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">{icon}</span>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
      </div>
      {activity ? (
        <h4 className="text-lg font-semibold text-navy mb-1 fade-in">{activity}</h4>
      ) : (
        <div className="h-6 w-3/4 shimmer rounded mb-2" />
      )}
      {locName && locName !== activity && (
        <p className="text-xs text-slate-500 mb-2 flex items-center gap-1 fade-in">
          <span>📍</span>
          {locName}
        </p>
      )}
      {description ? (
        <p className="text-sm text-slategray leading-relaxed mb-3 fade-in">
          {description}
        </p>
      ) : (
        <div className="space-y-2 mb-3">
          <div className="h-3 w-full shimmer rounded" />
          <div className="h-3 w-5/6 shimmer rounded" />
        </div>
      )}
      {tip ? (
        <div className="rounded-lg bg-coral/5 border border-coral/20 px-3 py-2 flex items-start gap-2 fade-in">
          <span className="text-coral">💡</span>
          <p className="text-xs text-slategray leading-relaxed">
            <span className="font-semibold text-navy">{t('trip.tip')} </span>
            {tip}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function ItineraryView({
  data,
  destination,
  duration,
  preferences,
  activeDay,
  onSelectDay,
}: {
  data: Partial<Itinerary> | null;
  destination: string;
  duration: number;
  preferences: string[];
  activeDay: number | 'all';
  onSelectDay: (d: number | 'all') => void;
}) {
  const { t } = useI18n();
  const days = (data?.days || []) as Partial<Itinerary['days'][number]>[];
  const highlights = (data?.highlights || []) as string[];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl overflow-hidden relative">
        <div className="hero-gradient p-7 sm:p-9 relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-coral/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral mb-3">
              {t('trip.itineraryHeader')}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
              {data?.destination || destination}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-white/80">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 text-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                {duration} {duration === 1 ? t('trip.dayOne') : t('trip.days')}
              </span>
              {preferences.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-1 rounded-full bg-coral/20 border border-coral/30 px-3 py-1 text-sm text-white"
                >
                  {p}
                </span>
              ))}
            </div>
            {highlights.length > 0 && (
              <div className="mt-5 pt-5 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
                  {t('trip.highlights')}
                </p>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                  {highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-white/90 fade-in"
                    >
                      <span className="text-coral mt-0.5">✦</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Day selector */}
      {duration > 1 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onSelectDay('all')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
              activeDay === 'all'
                ? 'bg-navy text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slategray hover:border-slate-300'
            }`}
          >
            {t('trip.days').replace(/^./, (c) => c.toUpperCase())} 1–{duration}
          </button>
          {Array.from({ length: duration }).map((_, idx) => {
            const dn = idx + 1;
            const active = activeDay === dn;
            return (
              <button
                key={dn}
                onClick={() => onSelectDay(dn)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  active
                    ? 'bg-navy text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slategray hover:border-slate-300'
                }`}
              >
                {t('trip.day')} {dn}
              </button>
            );
          })}
        </div>
      )}

      {/* Days */}
      <div className="space-y-6">
        {Array.from({ length: duration }).map((_, idx) => {
          if (activeDay !== 'all' && idx + 1 !== activeDay) return null;
          const day = days[idx];
          const dayNumber = idx + 1;
          return (
            <div
              key={idx}
              className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="flex-shrink-0 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-white font-bold text-lg">
                  {dayNumber}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-coral">
                    {t('trip.day')} {dayNumber}
                  </p>
                  {day?.theme ? (
                    <h3 className="text-2xl font-bold text-navy tracking-tight fade-in">
                      {day.theme}
                    </h3>
                  ) : (
                    <div className="h-7 w-2/3 mt-1 shimmer rounded" />
                  )}
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <SlotCard label={t('trip.morning')} slot={day?.morning} icon="☀️" />
                <SlotCard label={t('trip.afternoon')} slot={day?.afternoon} icon="🌤️" />
                <SlotCard label={t('trip.evening')} slot={day?.evening} icon="🌙" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
