'use client';

import { useLanguage } from '../../context/LanguageContext';
import { messages } from '../../i18n/messages';

export function LocalizedText({ text }: { text: string }) {
  const { language } = useLanguage();
  if (language === 'fr') return text;

  const leading = text.match(/^\s*/)?.[0] ?? '';
  const trailing = text.match(/\s*$/)?.[0] ?? '';
  const content = text.slice(leading.length, text.length - trailing.length || undefined);
  return `${leading}${messages[content] ?? content}${trailing}`;
}
