'use client';

import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PlannerForm from '@/components/PlannerForm';
import MovingBackground from '@/components/MovingBackground';
import { useI18n } from '@/components/I18nProvider';

const EXAMPLE_TRIPS = [
  {
    city: 'Almaty',
    label: 'Almaty, Kazakhstan',
    duration: 3,
    pref: 'Outdoors,Food',
    image:
      'https://images.unsplash.com/photo-1556610961-2fecc5927173?w=1200&q=80&auto=format&fit=crop',
  },
  {
    city: 'Samarkand',
    label: 'Samarkand, Uzbekistan',
    duration: 2,
    pref: 'Culture,Food',
    image:
      'https://images.unsplash.com/photo-1605792657660-596af9009e82?w=1200&q=80&auto=format&fit=crop',
  },
  {
    city: 'Istanbul',
    label: 'Istanbul, Turkey',
    duration: 3,
    pref: 'Culture,Food',
    image:
      'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1200&q=80&auto=format&fit=crop',
  },
  {
    city: 'Tokyo',
    label: 'Tokyo, Japan',
    duration: 4,
    pref: 'Food,Culture,Nightlife',
    image:
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=80&auto=format&fit=crop',
  },
  {
    city: 'New York',
    label: 'New York, USA',
    duration: 2,
    pref: 'Food,Culture',
    image:
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&q=80&auto=format&fit=crop',
  },
  {
    city: 'Bishkek',
    label: 'Bishkek, Kyrgyzstan',
    duration: 3,
    pref: 'Outdoors,Active',
    image:
      'https://images.unsplash.com/photo-1564507004663-b6dfb3c824d5?w=1200&q=80&auto=format&fit=crop',
  },
  {
    city: 'Santorini',
    label: 'Santorini, Greece',
    duration: 3,
    pref: 'Relaxation,Food',
    image:
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200&q=80&auto=format&fit=crop',
  },
  {
    city: 'Marrakech',
    label: 'Marrakech, Morocco',
    duration: 3,
    pref: 'Culture,Food',
    image:
      'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=1200&q=80&auto=format&fit=crop',
  },
];

const REVIEWS = [
  {
    name: 'Sophie L.',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&auto=format&fit=crop',
    quote:
      "I planned a 5-day trip to Lisbon in under a minute. The hidden cafés it suggested ended up being the highlight of my trip — way better than the usual tourist traps.",
  },
  {
    name: 'Aibek N.',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80&auto=format&fit=crop',
    quote:
      "Used WanderAI for a road trip from Almaty to Charyn Canyon. The map view made it so easy to see how the days fit together — and the local food tips were spot on.",
  },
];

export default function HomeClient() {
  const { t } = useI18n();

  return (
    <main className="min-h-screen bg-offwhite">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <MovingBackground />
        <div className="relative z-10">
          <Navbar variant="dark" />
          <div className="max-w-7xl mx-auto px-6 py-14 sm:py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight">
                {t('hero.title.line1')}
                <br />
                <span className="bg-gradient-to-r from-coral via-orange-400 to-amber-300 bg-clip-text text-transparent">
                  {t('hero.title.line2')}
                </span>
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-white/85 max-w-xl leading-relaxed">
                {t('hero.subtitle')}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
                <div className="flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-coral">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {t('hero.feature.free')}
                </div>
                <div className="flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-coral">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {t('hero.feature.instant')}
                </div>
                <div className="flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-coral">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {t('hero.feature.personalized')}
                </div>
              </div>
            </div>
            <div className="w-full max-w-xl mx-auto lg:ml-auto">
              <PlannerForm />
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-6 py-20 sm:py-28">
        <div className="text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral mb-3">
            {t('howItWorks.label')}
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-navy tracking-tight">
            {t('howItWorks.title')}
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          <div className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="mb-6 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 p-6 border border-slate-200/60">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                {t('form.destination.label')}
              </div>
              <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm text-navy flex items-center gap-2 mb-3">
                <span className="text-slate-400">📍</span>
                Almaty, Kazakhstan
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                {t('form.days.label')}
              </div>
              <div className="flex items-center gap-2 mb-3">
                <div className="rounded-xl bg-white border border-slate-200 px-4 py-2 text-sm font-semibold text-navy">3</div>
                <span className="text-xs text-slate-500">{t('form.days.unit')}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full bg-navy text-white text-xs px-3 py-1">🌲 {t('pref.outdoors')}</span>
                <span className="rounded-full bg-navy text-white text-xs px-3 py-1">🍜 {t('pref.food')}</span>
                <span className="rounded-full bg-slate-200 text-slategray text-xs px-3 py-1">🏛️ {t('pref.culture')}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-coral/10 text-coral font-bold text-sm">
                1
              </div>
              <p className="text-base text-slategray leading-relaxed">
                {t('howItWorks.card1')}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="mb-6 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 p-6 border border-slate-200/60">
              <div className="text-xs font-bold uppercase tracking-wider text-coral mb-2">
                {t('trip.day')} 1 · Almaty
              </div>
              <div className="space-y-2.5 mb-4">
                <div className="rounded-lg bg-white border border-slate-200 p-3">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">{t('trip.morning')}</div>
                  <div className="text-sm font-semibold text-navy">Kok Tobe & cable car</div>
                </div>
                <div className="rounded-lg bg-white border border-slate-200 p-3">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">{t('trip.afternoon')}</div>
                  <div className="text-sm font-semibold text-navy">Green Bazaar, Panfilov Park</div>
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 px-3 py-2.5 flex items-center gap-2">
                <span className="text-slate-400">💬</span>
                <span className="text-xs text-slate-500 flex-1">{t('chat.suggestion.veg')}…</span>
                <span className="rounded-md bg-coral text-white text-xs px-2 py-1 font-semibold">→</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-coral/10 text-coral font-bold text-sm">
                2
              </div>
              <p className="text-base text-slategray leading-relaxed">
                {t('howItWorks.card2')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EXAMPLE TRIPS */}
      <section className="bg-white border-y border-slate-200 py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral mb-3">
              {t('examples.label')}
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold text-navy tracking-tight">
              {t('examples.title')}
            </h2>
          </div>
        </div>
        <div className="overflow-x-auto no-scrollbar">
          <div className="flex gap-5 px-6 sm:px-10 lg:px-[calc((100vw-80rem)/2+1.5rem)] pb-2">
            {EXAMPLE_TRIPS.map((trip) => {
              const href = `/trip?destination=${encodeURIComponent(
                trip.label
              )}&duration=${trip.duration}&preferences=${encodeURIComponent(trip.pref)}`;
              return (
                <Link
                  key={trip.city}
                  href={href}
                  className="group relative flex-shrink-0 w-72 h-96 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={trip.image}
                    alt={trip.city}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-white/80 mb-2">
                      <span>
                        {trip.duration} {trip.duration === 1 ? t('trip.dayOne') : t('trip.days')}
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold tracking-tight">{trip.city}</h3>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/90 group-hover:text-coral transition-colors">
                      {t('examples.viewItinerary')}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="max-w-7xl mx-auto px-6 py-20 sm:py-28">
        <div className="text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral mb-3">
            {t('reviews.label')}
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-navy tracking-tight">
            {t('reviews.title')}
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {REVIEWS.map((r) => (
            <div
              key={r.name}
              className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-1 text-coral mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <p className="text-lg text-slategray leading-relaxed mb-6">
                &ldquo;{r.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.avatar}
                  alt={r.name}
                  className="h-11 w-11 rounded-full object-cover"
                />
                <div>
                  <div className="font-semibold text-navy">{r.name}</div>
                  <div className="text-xs text-slate-500">{t('reviews.happyTraveler')}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=2000&q=80&auto=format&fit=crop"
            alt="Mountain landscape"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/70 to-navy/40" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-24 sm:py-32 text-white">
          <div className="max-w-2xl">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              {t('cta.title')}
            </h2>
            <p className="mt-6 text-lg text-white/80 leading-relaxed">
              {t('cta.subtitle')}
            </p>
            <div className="mt-8">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-full bg-coral px-8 py-4 text-base font-semibold text-white shadow-xl hover:bg-orange-600 transition-all"
              >
                {t('nav.signUp')}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
