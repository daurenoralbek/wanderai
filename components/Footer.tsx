'use client';

import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-coral text-white font-bold text-base">
            W
          </span>
          <span className="font-bold text-lg text-navy">WanderAI</span>
        </Link>
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} WanderAI. {t('footer.tagline')}
        </p>
      </div>
    </footer>
  );
}
