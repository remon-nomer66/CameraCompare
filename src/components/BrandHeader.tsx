import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import { BRAND_SCALE, MAX_BRAND_TEXT_LENGTH } from '../config/layout';
import { disposeImage, type LoadedImage } from '../lib/loadImage';
import { LogoTooLargeError, saveLogo, type StoredLogo } from '../lib/logoLibrary';
import {
  applyKeying,
  type KeyingParams,
  loadLogoSource,
  type LogoSource,
} from '../lib/logoProcessing';
import { LogoColorRemover } from './LogoColorRemover';
import { LogoLibraryPicker } from './LogoLibraryPicker';

export type BrandMode = 'text' | 'logo';

export type BrandState =
  | { mode: 'text'; text: string }
  | {
      mode: 'logo';
      sourceBlob: Blob | null;
      sourceName: string;
      selectedLibraryId: string | null;
      keying: KeyingParams | null;
      processedImage: LoadedImage | null;
    };

export type BrandHeaderProps = {
  state: BrandState;
  onChange: (next: BrandState) => void;
  scale: number;
  onScaleChange: (scale: number) => void;
};

const EMPTY_LOGO_STATE: BrandState = {
  mode: 'logo',
  sourceBlob: null,
  sourceName: '',
  selectedLibraryId: null,
  keying: null,
  processedImage: null,
};

export function BrandHeader({ state, onChange, scale, onScaleChange }: BrandHeaderProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<LogoSource | null>(null);
  const sourceBlobRef = useRef<Blob | null>(null);
  const processedRef = useRef<LoadedImage | null>(null);

  // Load logo source when sourceBlob changes
  useEffect(() => {
    if (state.mode !== 'logo' || !state.sourceBlob) {
      if (sourceBlobRef.current !== null) {
        sourceBlobRef.current = null;
        setSource(null);
      }
      return;
    }
    if (sourceBlobRef.current === state.sourceBlob) return;
    sourceBlobRef.current = state.sourceBlob;

    let cancelled = false;
    (async () => {
      try {
        const next = await loadLogoSource(state.sourceBlob!);
        if (cancelled) return;
        setSource(next);
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        setError(t('slot.error.load'));
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.mode === 'logo' ? state.sourceBlob : null]);

  // Reprocess whenever source or keying changes
  useEffect(() => {
    if (state.mode !== 'logo' || !source) return;
    let cancelled = false;
    (async () => {
      try {
        const bitmap = await applyKeying(source, state.keying);
        if (cancelled) {
          if (bitmap !== source.bitmap) bitmap.close?.();
          return;
        }
        const previous = processedRef.current;
        const next: LoadedImage = {
          bitmap,
          width: bitmap.width,
          height: bitmap.height,
          sourceName: state.sourceName,
        };
        processedRef.current = next;
        if (state.mode === 'logo') {
          onChange({ ...state, processedImage: next });
        }
        if (previous && previous.bitmap !== source.bitmap) {
          disposeImage(previous);
        }
      } catch (err) {
        console.error(err);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, state.mode === 'logo' ? state.keying : null]);

  function setMode(mode: BrandMode) {
    if (mode === state.mode) return;
    if (state.mode === 'logo' && processedRef.current) {
      if (processedRef.current.bitmap !== source?.bitmap) {
        disposeImage(processedRef.current);
      }
      processedRef.current = null;
    }
    if (mode === 'text') {
      onChange({ mode: 'text', text: state.mode === 'text' ? state.text : '' });
    } else {
      onChange(EMPTY_LOGO_STATE);
    }
  }

  function handleFile(file: File) {
    setError(null);
    if (state.mode === 'logo' && processedRef.current) {
      if (processedRef.current.bitmap !== source?.bitmap) {
        disposeImage(processedRef.current);
      }
      processedRef.current = null;
    }
    onChange({
      mode: 'logo',
      sourceBlob: file,
      sourceName: file.name,
      selectedLibraryId: null,
      keying: null,
      processedImage: null,
    });
  }

  function clearLogo() {
    if (state.mode === 'logo' && processedRef.current) {
      if (processedRef.current.bitmap !== source?.bitmap) {
        disposeImage(processedRef.current);
      }
      processedRef.current = null;
    }
    onChange(EMPTY_LOGO_STATE);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSaveToLibrary() {
    if (state.mode !== 'logo' || !state.sourceBlob) return;
    try {
      const saved = await saveLogo(state.sourceBlob, state.sourceName);
      onChange({ ...state, selectedLibraryId: saved.id });
      setRefreshKey((n) => n + 1);
    } catch (err) {
      if (err instanceof LogoTooLargeError) {
        setError(err.message);
        return;
      }
      console.error(err);
      setError('Failed to save logo');
    }
  }

  function handlePickFromLibrary(logo: StoredLogo) {
    setError(null);
    onChange({
      mode: 'logo',
      sourceBlob: logo.blob,
      sourceName: logo.name,
      selectedLibraryId: logo.id,
      keying: null,
      processedImage: null,
    });
  }

  function handleKeyingChange(next: KeyingParams | null) {
    if (state.mode !== 'logo') return;
    onChange({ ...state, keying: next });
  }

  return (
    <div className="panel" aria-label={t('brand.header.label')}>
      <h2>{t('brand.header.label')}</h2>

      <div className="segmented stretch" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={state.mode === 'text'}
          className={state.mode === 'text' ? 'active' : ''}
          onClick={() => setMode('text')}
        >
          {t('brand.mode.text')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={state.mode === 'logo'}
          className={state.mode === 'logo' ? 'active' : ''}
          onClick={() => setMode('logo')}
        >
          {t('brand.mode.logo')}
        </button>
      </div>

      {state.mode === 'text' && (
        <input
          type="text"
          value={state.text}
          maxLength={MAX_BRAND_TEXT_LENGTH}
          placeholder={t('brand.text.placeholder')}
          onChange={(e) => onChange({ mode: 'text', text: e.target.value })}
          aria-label={t('brand.header.label')}
        />
      )}

      {state.mode === 'logo' && (
        <>
          <div className="button-stack">
            <button type="button" onClick={() => fileInputRef.current?.click()}>
              {t('brand.logo.upload')}
            </button>
            {state.sourceBlob && (
              <>
                <button type="button" className="ghost" onClick={handleSaveToLibrary}>
                  {t('brand.logo.save')}
                </button>
                <button type="button" className="ghost danger-text" onClick={clearLogo}>
                  {t('brand.logo.clear')}
                </button>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
            className="file-input-hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />

          {source && (
            <LogoColorRemover
              source={source}
              keying={state.keying}
              onChange={handleKeyingChange}
            />
          )}

          <div>
            <label>{t('brand.logo.library')}</label>
            <LogoLibraryPicker
              selectedId={state.selectedLibraryId}
              onPick={handlePickFromLibrary}
              refreshKey={refreshKey}
            />
          </div>
        </>
      )}

      {error && <div className="error">{error}</div>}

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            textTransform: 'none',
            color: 'var(--fg-muted)',
            letterSpacing: '0.02em',
          }}
        >
          <span>{t('brand.size.label')}</span>
          <span className="helper" style={{ textTransform: 'none' }}>
            {Math.round(scale * 100)}%
          </span>
        </span>
        <input
          type="range"
          min={BRAND_SCALE.min}
          max={BRAND_SCALE.max}
          step={BRAND_SCALE.step}
          value={scale}
          onChange={(e) => onScaleChange(Number(e.target.value))}
          style={{ width: '100%' }}
          aria-label={t('brand.size.label')}
        />
      </label>
    </div>
  );
}
