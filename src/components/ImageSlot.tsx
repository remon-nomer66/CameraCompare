import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import { disposeImage, loadImage, type LoadedImage } from '../lib/loadImage';
import { MAX_LABEL_LENGTH, type OverlayColor } from '../config/layout';

export type SlotState = {
  image: LoadedImage | null;
  overlayLabel: string;
  bottomLabel: string;
  overlayColor: OverlayColor;
};

export type ImageSlotProps = {
  index: number;
  state: SlotState;
  onChange: (next: SlotState) => void;
};

export function ImageSlot({ index, state, onChange }: ImageSlotProps) {
  const { t } = useI18n();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<
    { kind: 'idle' } | { kind: 'loading' } | { kind: 'converting' } | { kind: 'error'; message: string }
  >({ kind: 'idle' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastImageRef = useRef<LoadedImage | null>(null);

  useEffect(() => {
    if (!state.image) {
      setPreviewUrl(null);
      lastImageRef.current = null;
      return;
    }
    if (lastImageRef.current === state.image) return;
    lastImageRef.current = state.image;
    const canvas = document.createElement('canvas');
    canvas.width = state.image.width;
    canvas.height = state.image.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(state.image.bitmap, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      },
      'image/jpeg',
      0.8,
    );
  }, [state.image]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleFile(file: File) {
    const previousImage = state.image;
    setStatus({ kind: 'loading' });
    try {
      const loaded = await loadImage(file, {
        onHeicConversionStart: () => setStatus({ kind: 'converting' }),
      });
      onChange({ ...state, image: loaded });
      if (previousImage) disposeImage(previousImage);
      setStatus({ kind: 'idle' });
    } catch (err) {
      setStatus({ kind: 'error', message: t('slot.error.load') });
      console.error(err);
    }
  }

  function pickFile() {
    fileInputRef.current?.click();
  }

  function clearImage() {
    if (state.image) disposeImage(state.image);
    onChange({ ...state, image: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div className="slot-card">
      <div className="slot-preview" onClick={pickFile} role="button" tabIndex={0}>
        {previewUrl ? (
          <img src={previewUrl} alt="" />
        ) : status.kind === 'loading' || status.kind === 'converting' ? (
          <span>{status.kind === 'converting' ? t('slot.heic.converting') : t('slot.loading')}</span>
        ) : (
          <span>{t('slot.upload')}</span>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.gif,.avif,.heic,.heif"
        className="file-input-hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      <input
        type="text"
        value={state.overlayLabel}
        maxLength={MAX_LABEL_LENGTH}
        placeholder={t('slot.overlay.placeholder')}
        onChange={(e) => onChange({ ...state, overlayLabel: e.target.value })}
        aria-label={`Slot ${index + 1} overlay label`}
      />
      {(() => {
        const current = state.overlayColor ?? 'white';
        return (
          <div
            className="segmented stretch"
            role="radiogroup"
            aria-label={t('slot.overlay.color')}
          >
            <button
              type="button"
              role="radio"
              aria-checked={current === 'white'}
              className={current === 'white' ? 'active' : ''}
              onClick={() => onChange({ ...state, overlayColor: 'white' })}
            >
              {t('slot.overlay.color.white')}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={current === 'black'}
              className={current === 'black' ? 'active' : ''}
              onClick={() => onChange({ ...state, overlayColor: 'black' })}
            >
              {t('slot.overlay.color.black')}
            </button>
          </div>
        );
      })()}
      <input
        type="text"
        value={state.bottomLabel}
        maxLength={MAX_LABEL_LENGTH}
        placeholder={t('slot.label.placeholder')}
        onChange={(e) => onChange({ ...state, bottomLabel: e.target.value })}
        aria-label={`Slot ${index + 1} bottom label`}
      />

      <div className="button-stack">
        <button type="button" onClick={pickFile}>
          {state.image ? t('slot.replace') : t('slot.upload')}
        </button>
        {state.image && (
          <button type="button" className="ghost danger-text" onClick={clearImage}>
            {t('slot.remove')}
          </button>
        )}
      </div>

      {status.kind === 'error' && <div className="error">{status.message}</div>}
    </div>
  );
}
