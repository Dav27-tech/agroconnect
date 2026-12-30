'use client';

import { IconGlobe } from '../ui/Icons';
import { useLanguage } from '../../context/LanguageContext';

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { language, toggleLanguage } = useLanguage();
  const nextLanguage = language === 'fr' ? 'English' : 'French';
  const actionLabel = language === 'fr' ? 'Passer en anglais' : 'Switch to French';

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={actionLabel}
      title={actionLabel}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-xs font-bold text-stone-700 shadow-sm transition hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 ${compact ? 'w-full' : ''}`}
    >
      <IconGlobe className="h-4 w-4 text-emerald-800" aria-hidden="true" />
      <span>{language === 'fr' ? 'EN' : 'FR'}</span>
      <span className="sr-only">{nextLanguage}</span>
    </button>
  );
}
