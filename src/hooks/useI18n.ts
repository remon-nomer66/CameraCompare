import { createContext, useContext } from 'react';
import { DEFAULT_LOCALE, type Locale, t as translate } from '../config/i18n';

export type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
};

export const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (key) => translate(DEFAULT_LOCALE, key),
});

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
