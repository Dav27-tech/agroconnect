'use client';

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import type { Language } from '../i18n/messages';

interface LanguageContextValue {
  language: Language;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = 'agroconnect_language';
const LANGUAGE_CHANGE_EVENT = 'agroconnect-language-change';
let fallbackLanguage: Language = 'fr';
let storageWarningShown = false;

function getLanguageSnapshot(): Language {
  if (typeof window === 'undefined') return 'fr';
  try {
    const savedLanguage = window.localStorage.getItem(STORAGE_KEY);
    if (savedLanguage === 'fr' || savedLanguage === 'en') {
      fallbackLanguage = savedLanguage;
      return savedLanguage;
    }
    return 'fr';
  } catch (error) {
    if (!storageWarningShown) {
      console.warn('Could not read the saved language from browser storage.', error);
      storageWarningShown = true;
    }
    return fallbackLanguage;
  }
}

function subscribeToLanguage(listener: () => void) {
  window.addEventListener('storage', listener);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, listener);
  };
}

function updateLanguage(language: Language) {
  fallbackLanguage = language;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch (error) {
    console.warn('Could not persist the selected language in browser storage.', error);
  }
  window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, (): Language => 'fr');
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.lang = language;
    const title = language === 'en'
      ? 'AgroConnect | DRC Agricultural Marketplace'
      : 'AgroConnect | Marché Agricole Numérique de la RDC';
    const updateTitle = () => {
      if (document.title !== title) document.title = title;
    };
    updateTitle();
    const titleObserver = new MutationObserver(updateTitle);
    titleObserver.observe(document.head, { childList: true, subtree: true, characterData: true });

    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) {
      description.content = language === 'en'
        ? 'Agricultural marketplace in the Democratic Republic of the Congo. Sellers list their products and buyers order directly.'
        : 'Place de marché agricole en République Démocratique du Congo. Les vendeurs publient leurs produits et les acheteurs commandent directement.';
    }

    return () => titleObserver.disconnect();
  }, [language, pathname]);

  const toggleLanguage = useCallback(() => {
    updateLanguage(getLanguageSnapshot() === 'fr' ? 'en' : 'fr');
  }, []);

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
