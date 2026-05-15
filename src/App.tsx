import { useCallback, useEffect, useMemo, useState } from 'react';
import { BrandHeader, type BrandState } from './components/BrandHeader';
import { LanguageSwitch } from './components/LanguageSwitch';
import { OutputControls } from './components/OutputControls';
import { Preview, buildComposeRequest } from './components/Preview';
import { PrivacyNoticeModal } from './components/PrivacyNoticeModal';
import { SlotGrid } from './components/SlotGrid';
import { TermsPage } from './components/TermsPage';
import { PrivacyPage } from './components/PrivacyPage';
import type { SlotState } from './components/ImageSlot';
import {
  DEFAULT_LOCALE,
  detectLocale,
  type Locale,
  persistLocale,
  t as translate,
} from './config/i18n';
import {
  BRAND_SCALE,
  DEFAULT_ASPECT_ID,
  DEFAULT_PRESET_ID,
  IMAGE_ASPECT_PRESETS,
  type ExportFormat,
  type GridMode,
  type ImageAspectId,
  OUTPUT_PRESETS,
  type OutputPresetId,
} from './config/layout';
import { aspectFits, composeToCanvas } from './lib/compose';
import { buildFileName, canvasToBlob, saveBlob } from './lib/exportImage';
import { hasSeenPrivacyNotice, markPrivacyNoticeSeen } from './lib/logoLibrary';
import { GITHUB_REPO_URL } from './config/repo';
import { I18nContext } from './hooks/useI18n';

const INITIAL_BRAND: BrandState = { mode: 'text', text: '' };

function emptySlot(): SlotState {
  return {
    image: null,
    overlayLabel: '',
    bottomLabel: '',
    overlayColor: 'white',
  };
}

const INITIAL_SLOTS: SlotState[] = [
  emptySlot(),
  emptySlot(),
  emptySlot(),
  emptySlot(),
];

type Page = 'home' | 'terms' | 'privacy';

function pageFromHash(): Page {
  if (typeof window === 'undefined') return 'home';
  const h = window.location.hash.replace(/^#\/?/, '');
  if (h === 'terms') return 'terms';
  if (h === 'privacy') return 'privacy';
  return 'home';
}

export function App() {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [gridMode, setGridMode] = useState<GridMode>('pair');
  const [presetId, setPresetId] = useState<OutputPresetId>(DEFAULT_PRESET_ID);
  const [aspectId, setAspectId] = useState<ImageAspectId>(DEFAULT_ASPECT_ID);
  const [format, setFormat] = useState<ExportFormat>('jpeg');
  const [brand, setBrand] = useState<BrandState>(INITIAL_BRAND);
  const [brandScale, setBrandScale] = useState<number>(BRAND_SCALE.default);
  const [slots, setSlots] = useState<SlotState[]>(INITIAL_SLOTS);
  const [exporting, setExporting] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [page, setPage] = useState<Page>('home');

  useEffect(() => {
    setLocaleState(detectLocale());
    setPrivacyOpen(!hasSeenPrivacyNotice());
    setPage(pageFromHash());
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  const i18nValue = useMemo(
    () => ({ locale, setLocale, t: (key: string) => translate(locale, key) }),
    [locale, setLocale],
  );

  const aspect =
    IMAGE_ASPECT_PRESETS.find((a) => a.id === aspectId) ?? IMAGE_ASPECT_PRESETS[0]!;

  useEffect(() => {
    const current = OUTPUT_PRESETS.find((p) => p.id === presetId);
    if (
      current &&
      !aspectFits(current.width, current.height, gridMode, aspect.value, true, brandScale)
    ) {
      const replacement = OUTPUT_PRESETS.find((p) =>
        aspectFits(p.width, p.height, gridMode, aspect.value, true, brandScale),
      );
      if (replacement && replacement.id !== presetId) {
        setPresetId(replacement.id);
      }
    }
  }, [aspect.value, gridMode, brandScale, presetId]);

  const preset = OUTPUT_PRESETS.find((p) => p.id === presetId) ?? OUTPUT_PRESETS[0]!;

  function handleSlotChange(index: number, next: SlotState) {
    const normalized: SlotState = { ...next, overlayColor: next.overlayColor ?? 'white' };
    setSlots((prev) => prev.map((s, i) => (i === index ? normalized : s)));
  }

  function handlePrivacyClose() {
    markPrivacyNoticeSeen();
    setPrivacyOpen(false);
  }

  async function buildBlob(): Promise<Blob | null> {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      try {
        await document.fonts.ready;
      } catch {
        // ignore
      }
    }
    try {
      const canvas = composeToCanvas(
        buildComposeRequest({
          width: preset.width,
          height: preset.height,
          gridMode,
          brand,
          brandScale,
          imageAspect: aspect.value,
          slots: slots.slice(0, gridMode === 'pair' ? 2 : 4),
          locale,
        }),
      );
      return await canvasToBlob(canvas, format);
    } catch (err) {
      console.error(err);
      return null;
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const blob = await buildBlob();
      if (!blob) return;
      const filename = buildFileName(format);
      await saveBlob(blob, filename, format);
    } finally {
      setExporting(false);
    }
  }

  const visibleSlots = slots.slice(0, gridMode === 'pair' ? 2 : 4);

  function navigateHome() {
    window.location.hash = '';
  }

  if (page === 'terms') {
    return (
      <I18nContext.Provider value={i18nValue}>
        <TermsPage onBack={navigateHome} />
      </I18nContext.Provider>
    );
  }
  if (page === 'privacy') {
    return (
      <I18nContext.Provider value={i18nValue}>
        <PrivacyPage onBack={navigateHome} />
      </I18nContext.Provider>
    );
  }

  return (
    <I18nContext.Provider value={i18nValue}>
      <PrivacyNoticeModal open={privacyOpen} onClose={handlePrivacyClose} />
      <div className="app">
        <header className="app-header">
          <div>
            <h1>{i18nValue.t('app.title')}</h1>
            <p className="tagline">{i18nValue.t('app.tagline')}</p>
          </div>
          <div className="header-right">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="star-plea-link"
              aria-label={i18nValue.t('footer.starPlea')}
              title={i18nValue.t('footer.starPlea')}
            >
              <span className="star-plea">{i18nValue.t('footer.starPlea')}</span>
            </a>
            <LanguageSwitch />
          </div>
        </header>

        <main className="app-main">
          <section className="controls-column" aria-label="Controls">
            <BrandHeader
              state={brand}
              onChange={setBrand}
              scale={brandScale}
              onScaleChange={setBrandScale}
            />

            <div className="panel">
              <h2>{i18nValue.t('grid.mode.pair')}</h2>
              <SlotGrid
                gridMode={gridMode}
                slots={visibleSlots}
                onSlotChange={handleSlotChange}
              />
            </div>

            <OutputControls
              gridMode={gridMode}
              onGridModeChange={setGridMode}
              presetId={presetId}
              onPresetChange={setPresetId}
              format={format}
              onFormatChange={setFormat}
              aspectId={aspectId}
              onAspectChange={setAspectId}
              brandScale={brandScale}
              exporting={exporting}
              onExport={handleExport}
            />
          </section>

          <section className="preview-column" aria-label="Preview">
            <Preview
              width={preset.width}
              height={preset.height}
              gridMode={gridMode}
              brand={brand}
              brandScale={brandScale}
              imageAspect={aspect.value}
              slots={visibleSlots}
              locale={locale}
            />
          </section>
        </main>

        <footer className="footer">
          <span>© CameraCompare</span>
          <a href="#terms">{i18nValue.t('footer.terms')}</a>
          <a href="#privacy">{i18nValue.t('footer.privacy')}</a>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="source-link"
          >
            <span>{i18nValue.t('footer.source')}</span>
            <span className="star-plea">{i18nValue.t('footer.starPlea')}</span>
          </a>
        </footer>
      </div>
    </I18nContext.Provider>
  );
}
