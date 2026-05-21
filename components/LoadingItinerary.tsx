'use client';

import { useI18n } from '@/components/I18nProvider';

export default function LoadingItinerary({
  destination,
  duration,
}: {
  destination: string;
  duration: number;
}) {
  const { t } = useI18n();
  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-10 sm:p-14 text-center shadow-sm">
      <div className="inline-flex items-center justify-center mb-6">
        <div className="relative">
          <div className="text-6xl animate-float">✈️</div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-12 h-2 bg-slate-200 rounded-full blur-sm" />
        </div>
      </div>
      <h2 className="text-2xl sm:text-3xl font-bold text-navy mb-2">
        {t('trip.loading.title', { duration })}
        {destination ? ` — ${destination}` : ''}
      </h2>
      <p className="text-slategray mb-8">{t('trip.loading.subtitle')}</p>
      <div className="flex items-center justify-center gap-1.5">
        <span className="typing-dot inline-block h-2 w-2 rounded-full bg-coral" />
        <span className="typing-dot inline-block h-2 w-2 rounded-full bg-coral" />
        <span className="typing-dot inline-block h-2 w-2 rounded-full bg-coral" />
      </div>
    </div>
  );
}
