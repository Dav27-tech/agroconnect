import React from 'react';
import { LocalizedText } from '../i18n/LocalizedText';
import Link from 'next/link';
import { Button } from './Button';
import { IconPlant } from './Icons';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  icon = <IconPlant className="w-7 h-7" aria-hidden="true" />,
  actionText,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-dashed border-stone-300 max-w-xl mx-auto my-8">
      <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-stone-900 mb-2">      <LocalizedText text={title} /></h3>
      <p className="text-sm text-stone-500 max-w-md mb-6 leading-relaxed">      <LocalizedText text={description} /></p>
      {actionText && actionHref && (
        <Link href={actionHref}>
          <Button variant="primary"><LocalizedText text={actionText} /></Button>
        </Link>
      )}
      {actionText && onAction && !actionHref && (
        <Button variant="primary" onClick={onAction}>
          <LocalizedText text={actionText} />
        </Button>
      )}
    </div>
  );
}
