'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useI18n } from '@/components/I18nProvider';

export default function SignUpClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, signUp, loading } = useAuth();
  const { t } = useI18n();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [topError, setTopError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const redirectTo = params.get('redirect') || '/';

  useEffect(() => {
    if (!loading && user) router.replace(redirectTo);
  }, [loading, user, redirectTo, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTopError(null);
    setFieldErrors({});

    const localErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) localErrors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      localErrors.email = 'Please enter a valid email address.';
    if (form.password.length < 8)
      localErrors.password = 'Password must be at least 8 characters.';
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setSubmitting(true);
    const result = await signUp({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
    });
    setSubmitting(false);

    if (result.ok) {
      router.replace(redirectTo);
    } else {
      if (result.fieldErrors) setFieldErrors(result.fieldErrors);
      else setTopError(result.error);
    }
  };

  const pwStrength = passwordStrength(form.password);

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-navy tracking-tight">
          {t('signUp.title')}
        </h1>
        <p className="mt-2 text-slategray">{t('signUp.subtitle')}</p>
      </div>

      {topError && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
        >
          {topError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-3xl bg-white border border-slate-200 p-7 shadow-sm space-y-4"
      >
        <Field
          label={t('signUp.name')}
          error={fieldErrors.name}
          input={
            <input
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => {
                setForm((f) => ({ ...f, name: e.target.value }));
                if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="Ada Lovelace"
              className={inputCls(!!fieldErrors.name)}
            />
          }
        />
        <Field
          label={t('signUp.email')}
          error={fieldErrors.email}
          input={
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => {
                setForm((f) => ({ ...f, email: e.target.value }));
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="you@example.com"
              className={inputCls(!!fieldErrors.email)}
            />
          }
        />
        <Field
          label={t('signUp.password')}
          error={fieldErrors.password}
          hint={
            form.password
              ? `Strength: ${pwStrength.label}`
              : t('signUp.password.hint')
          }
          input={
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => {
                  setForm((f) => ({ ...f, password: e.target.value }));
                  if (fieldErrors.password)
                    setFieldErrors((p) => ({ ...p, password: '' }));
                }}
                placeholder={t('signUp.password.hint')}
                className={inputCls(!!fieldErrors.password) + ' pr-16'}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-navy transition-colors"
              >
                {showPw ? t('common.hide') : t('common.show')}
              </button>
            </div>
          }
        />

        {form.password && (
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= pwStrength.score ? pwStrength.color : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-coral text-white px-6 py-3.5 text-base font-semibold shadow-lg shadow-coral/30 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {submitting ? (
            <>
              <span className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              {t('signUp.submitting')}
            </>
          ) : (
            t('signUp.submit')
          )}
        </button>

        <p className="text-center text-sm text-slategray pt-2">
          {t('signUp.alreadyHaveAccount')}{' '}
          <Link
            href={`/sign-in${
              redirectTo !== '/'
                ? `?redirect=${encodeURIComponent(redirectTo)}`
                : ''
            }`}
            className="text-coral font-semibold hover:underline"
          >
            {t('nav.signIn')}
          </Link>
        </p>
      </form>
    </div>
  );
}

function inputCls(hasError: boolean) {
  return [
    'w-full rounded-xl border px-4 py-3 text-base text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all',
    hasError
      ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
      : 'border-slate-200 focus:border-coral focus:ring-coral/20',
  ].join(' ');
}

function Field({
  label,
  error,
  input,
  hint,
}: {
  label: string;
  error?: string;
  hint?: string;
  input: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
        {label}
      </label>
      {input}
      {error ? (
        <p className="mt-1.5 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

function passwordStrength(pw: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!pw) return { score: 0, label: '—', color: 'bg-slate-200' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { label: 'Too short', color: 'bg-red-400' },
    { label: 'Weak', color: 'bg-orange-400' },
    { label: 'OK', color: 'bg-yellow-400' },
    { label: 'Strong', color: 'bg-emerald-500' },
    { label: 'Excellent', color: 'bg-emerald-600' },
  ];
  return { score, label: map[score].label, color: map[score].color };
}
