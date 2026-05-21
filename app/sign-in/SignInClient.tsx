'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useI18n } from '@/components/I18nProvider';

export default function SignInClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, signIn, loading } = useAuth();
  const { t } = useI18n();

  const [form, setForm] = useState({ email: '', password: '' });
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      localErrors.email = 'Please enter a valid email address.';
    if (!form.password) localErrors.password = 'Password is required.';
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setSubmitting(true);
    const result = await signIn({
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

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-navy tracking-tight">
          {t('signIn.title')}
        </h1>
        <p className="mt-2 text-slategray">{t('signIn.subtitle')}</p>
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
          label={t('signUp.email')}
          error={fieldErrors.email}
          input={
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => {
                setForm((f) => ({ ...f, email: e.target.value }));
                if (fieldErrors.email)
                  setFieldErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="you@example.com"
              className={inputCls(!!fieldErrors.email)}
            />
          }
        />
        <Field
          label={t('signUp.password')}
          error={fieldErrors.password}
          input={
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => {
                  setForm((f) => ({ ...f, password: e.target.value }));
                  if (fieldErrors.password)
                    setFieldErrors((p) => ({ ...p, password: '' }));
                }}
                placeholder="••••••••"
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

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-coral text-white px-6 py-3.5 text-base font-semibold shadow-lg shadow-coral/30 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {submitting ? (
            <>
              <span className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              {t('signIn.submitting')}
            </>
          ) : (
            t('signIn.submit')
          )}
        </button>

        <p className="text-center text-sm text-slategray pt-2">
          {t('signIn.newHere')}{' '}
          <Link
            href={`/sign-up${
              redirectTo !== '/'
                ? `?redirect=${encodeURIComponent(redirectTo)}`
                : ''
            }`}
            className="text-coral font-semibold hover:underline"
          >
            {t('nav.signUp')}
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
}: {
  label: string;
  error?: string;
  input: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
        {label}
      </label>
      {input}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
