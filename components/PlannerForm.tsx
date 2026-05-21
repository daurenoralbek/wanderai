'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useI18n } from '@/components/I18nProvider';

const POPULAR_DESTINATIONS = [
  // Kazakhstan & Central Asia
  'Almaty, Kazakhstan',
  'Astana, Kazakhstan',
  'Shymkent, Kazakhstan',
  'Turkistan, Kazakhstan',
  'Charyn Canyon, Kazakhstan',
  'Big Almaty Lake, Kazakhstan',
  'Kolsai Lakes, Kazakhstan',
  'Tashkent, Uzbekistan',
  'Samarkand, Uzbekistan',
  'Bukhara, Uzbekistan',
  'Khiva, Uzbekistan',
  'Bishkek, Kyrgyzstan',
  'Karakol, Kyrgyzstan',
  'Issyk-Kul, Kyrgyzstan',
  'Dushanbe, Tajikistan',
  'Ashgabat, Turkmenistan',
  // Europe
  'Paris, France',
  'London, United Kingdom',
  'Rome, Italy',
  'Barcelona, Spain',
  'Madrid, Spain',
  'Amsterdam, Netherlands',
  'Berlin, Germany',
  'Vienna, Austria',
  'Prague, Czech Republic',
  'Budapest, Hungary',
  'Lisbon, Portugal',
  'Santorini, Greece',
  'Athens, Greece',
  'Reykjavik, Iceland',
  'Copenhagen, Denmark',
  'Stockholm, Sweden',
  'Edinburgh, Scotland',
  'Dublin, Ireland',
  // Middle East
  'Istanbul, Turkey',
  'Cappadocia, Turkey',
  'Dubai, UAE',
  'Abu Dhabi, UAE',
  'Petra, Jordan',
  'Tel Aviv, Israel',
  'Cairo, Egypt',
  // Asia
  'Tokyo, Japan',
  'Kyoto, Japan',
  'Osaka, Japan',
  'Seoul, South Korea',
  'Beijing, China',
  'Shanghai, China',
  'Hong Kong',
  'Singapore',
  'Bangkok, Thailand',
  'Chiang Mai, Thailand',
  'Bali, Indonesia',
  'Hanoi, Vietnam',
  'Ho Chi Minh City, Vietnam',
  'Kuala Lumpur, Malaysia',
  'Manila, Philippines',
  'Kathmandu, Nepal',
  'Delhi, India',
  'Mumbai, India',
  'Jaipur, India',
  // Americas
  'New York, USA',
  'Los Angeles, USA',
  'San Francisco, USA',
  'Chicago, USA',
  'Miami, USA',
  'Las Vegas, USA',
  'Toronto, Canada',
  'Vancouver, Canada',
  'Mexico City, Mexico',
  'Cancun, Mexico',
  'Havana, Cuba',
  'Rio de Janeiro, Brazil',
  'Buenos Aires, Argentina',
  'Lima, Peru',
  'Cusco, Peru',
  // Africa & Oceania
  'Marrakech, Morocco',
  'Casablanca, Morocco',
  'Cape Town, South Africa',
  'Nairobi, Kenya',
  'Zanzibar, Tanzania',
  'Sydney, Australia',
  'Melbourne, Australia',
  'Auckland, New Zealand',
  'Queenstown, New Zealand',
];

const PREFERENCE_OPTIONS = [
  { key: 'food', label: 'Food', emoji: '🍜' },
  { key: 'outdoors', label: 'Outdoors', emoji: '🌲' },
  { key: 'active', label: 'Active', emoji: '🥾' },
  { key: 'petFriendly', label: 'Pet friendly', emoji: '🐾' },
  { key: 'vegetarian', label: 'Vegetarian', emoji: '🥗' },
  { key: 'nightlife', label: 'Nightlife', emoji: '🌃' },
  { key: 'culture', label: 'Culture', emoji: '🏛️' },
  { key: 'indoors', label: 'Indoors', emoji: '🏠' },
  { key: 'relaxation', label: 'Relaxation', emoji: '🧘' },
  { key: 'childFriendly', label: 'Child friendly', emoji: '👶' },
  { key: 'vegan', label: 'Vegan', emoji: '🌱' },
] as const;

export default function PlannerForm({
  compact = false,
  defaultDestination = '',
  defaultDuration = 3,
  defaultPreferences = [] as string[],
}: {
  compact?: boolean;
  defaultDestination?: string;
  defaultDuration?: number;
  defaultPreferences?: string[];
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [destination, setDestination] = useState(defaultDestination);
  const [duration, setDuration] = useState<number>(defaultDuration);
  const [prefs, setPrefs] = useState<string[]>(defaultPreferences);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const suggestions = useMemo(() => {
    const q = destination.trim().toLowerCase();
    if (!q) return POPULAR_DESTINATIONS.slice(0, 8);
    return POPULAR_DESTINATIONS.filter((d) => d.toLowerCase().includes(q)).slice(0, 8);
  }, [destination]);

  const togglePref = (label: string) => {
    setPrefs((prev) =>
      prev.includes(label) ? prev.filter((p) => p !== label) : [...prev, label]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    setSubmitting(true);
    const params = new URLSearchParams({
      destination: destination.trim(),
      duration: String(duration),
      preferences: prefs.join(','),
    });
    router.push(`/trip?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`w-full ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      } rounded-3xl bg-white shadow-xl shadow-black/10 border border-slate-200/60`}
    >
      <div className="space-y-5">
        {/* Destination */}
        <div className="relative">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            {t('form.destination.label')}
          </label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              placeholder={t('form.destination.placeholder')}
              className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-base text-navy placeholder:text-slate-400 focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all"
              required
            />
          </div>
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-20 left-0 right-0 mt-2 rounded-xl bg-white border border-slate-200 shadow-lg max-h-72 overflow-y-auto">
              {suggestions.map((s) => (
                <button
                  type="button"
                  key={s}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setDestination(s);
                    setShowSuggestions(false);
                  }}
                  className="flex items-center gap-3 w-full text-left px-4 py-2.5 hover:bg-slate-50 text-sm text-slategray border-b border-slate-100 last:border-b-0 transition-colors"
                >
                  <span className="text-slate-400">📍</span>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Duration */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            {t('form.days.label')}
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDuration((d) => Math.max(1, d - 1))}
              className="h-11 w-11 rounded-xl border border-slate-200 bg-white text-navy text-lg font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all"
              aria-label="−"
            >
              −
            </button>
            <input
              type="number"
              min={1}
              max={30}
              value={duration}
              onChange={(e) =>
                setDuration(Math.min(30, Math.max(1, Number(e.target.value) || 1)))
              }
              className="w-20 text-center rounded-xl border border-slate-200 bg-white px-3 py-3 text-base font-semibold text-navy focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setDuration((d) => Math.min(30, d + 1))}
              className="h-11 w-11 rounded-xl border border-slate-200 bg-white text-navy text-lg font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all"
              aria-label="+"
            >
              +
            </button>
            <span className="text-sm text-slate-500">{t('form.days.unit')}</span>
          </div>
        </div>

        {/* Preferences */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            {t('form.preferences.label')}
          </label>
          <div className="flex flex-wrap gap-2">
            {PREFERENCE_OPTIONS.map(({ key, label, emoji }) => {
              const active = prefs.includes(label);
              return (
                <button
                  type="button"
                  key={label}
                  onClick={() => togglePref(label)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-all ${
                    active
                      ? 'bg-navy text-white shadow-sm'
                      : 'bg-slate-100 text-slategray hover:bg-slate-200'
                  }`}
                >
                  <span>{emoji}</span>
                  {t(`pref.${key}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!destination.trim() || submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-coral px-6 py-4 text-base font-semibold text-white shadow-lg shadow-coral/30 hover:bg-orange-600 hover:shadow-xl hover:shadow-coral/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {submitting ? (
            <>
              <span className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              {t('form.submit.loading')}
            </>
          ) : (
            <>
              {t('form.submit')}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
