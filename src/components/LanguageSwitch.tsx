import { useI18n } from '../hooks/useI18n';
import { SUPPORTED_LOCALES, type Locale } from '../config/i18n';

const LOCALE_LABELS: Record<Locale, string> = {
  ja: '日本語',
  en: 'English',
};

export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n();
  return (
    <div className="lang-select" aria-label={t('lang.switch')}>
      {SUPPORTED_LOCALES.map((loc) => (
        <button
          key={loc}
          type="button"
          aria-pressed={locale === loc}
          className={locale === loc ? 'active' : ''}
          onClick={() => setLocale(loc)}
        >
          {LOCALE_LABELS[loc]}
        </button>
      ))}
    </div>
  );
}
