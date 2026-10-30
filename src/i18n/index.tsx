import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { en } from './en';
import { pl, type TranslationKey } from './pl';

export type Language = 'pl' | 'en';
export type { TranslationKey };

const DICTIONARIES: Record<Language, Record<TranslationKey, string>> = { pl, en };
const LOCALES: Record<Language, string> = { pl: 'pl-PL', en: 'en-GB' };
const STORAGE_KEY = 'chlebek.language';

/** Polish is the default language regardless of the device settings. */
let current: Language = 'pl';

type Params = Record<string, string | number>;

export const translate = (language: Language, key: TranslationKey, params?: Params): string => {
  let text = DICTIONARIES[language][key] ?? key;
  if (params) {
    for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
};

/** Translates outside React (share captions, error messages). Components must use `useI18n` so they re-render. */
export const t = (key: TranslationKey, params?: Params): string => translate(current, key, params);

export const localeFor = (language: Language) => LOCALES[language];

type I18nValue = {
  t: (key: TranslationKey, params?: Params) => string;
  language: Language;
  /** BCP 47 locale for date formatting, e.g. "pl-PL". */
  locale: string;
  setLanguage: (l: Language) => void;
};

const I18nContext = createContext<I18nValue | null>(null);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(current);

  const apply = useCallback((l: Language) => {
    current = l;
    setLanguageState(l);
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = l;
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = current;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v === 'pl' || v === 'en') apply(v);
      })
      .catch(() => {});
  }, [apply]);

  const setLanguage = useCallback(
    (l: Language) => {
      apply(l);
      AsyncStorage.setItem(STORAGE_KEY, l).catch(() => {});
    },
    [apply],
  );

  // `t` closes over `language`, so its identity changes with the language and every
  // memoized (React Compiler) consumer recomputes its text.
  const value = useMemo<I18nValue>(
    () => ({
      t: (key, params) => translate(language, key, params),
      language,
      locale: LOCALES[language],
      setLanguage,
    }),
    [language, setLanguage],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
};
