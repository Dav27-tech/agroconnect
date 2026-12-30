'use client';

import React from 'react';
import { LocalizedText } from '../i18n/LocalizedText';
import { useLanguage } from '../../context/LanguageContext';
import { messages } from '../../i18n/messages';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({
  label,
  error,
  options,
  placeholder,
  className = '',
  id,
  ...props
}: SelectProps) {
  const { language } = useLanguage();
  const localize = (value: string) => language === 'en' ? messages[value] ?? value : value;
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
          <LocalizedText text={label} />
        </label>
      )}
      <div className="relative rounded-xl border border-stone-300 bg-white transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20 shadow-xs">
        <select
          id={selectId}
          className={`w-full bg-transparent appearance-none px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none pr-10 cursor-pointer ${className}`}
          {...props}
          aria-label={props['aria-label'] ? localize(props['aria-label']) : undefined}
          title={props.title ? localize(props.title) : undefined}
        >
          {placeholder && (
            <option value="" disabled>
              <LocalizedText text={placeholder} />
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              <LocalizedText text={opt.label} />
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && <p className="mt-1 text-xs text-red-600 font-medium">{error}</p>}
    </div>
  );
}

