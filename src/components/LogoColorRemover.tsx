import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import {
  KEYING_DEFAULTS,
  type KeyingParams,
  type LogoSource,
  pickColorFromSource,
  processPixels,
  rgbToHex,
} from '../lib/logoProcessing';

export type LogoColorRemoverProps = {
  source: LogoSource | null;
  keying: KeyingParams | null;
  onChange: (next: KeyingParams | null) => void;
};

const PREVIEW_MAX = 220;
const CHECKER_TILE = 10;

function drawChecker(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#0a0a0a';
  for (let y = 0; y < height; y += CHECKER_TILE) {
    for (let x = 0; x < width; x += CHECKER_TILE) {
      if (((x / CHECKER_TILE) + (y / CHECKER_TILE)) % 2 === 0) {
        ctx.fillRect(x, y, CHECKER_TILE, CHECKER_TILE);
      }
    }
  }
}

export function LogoColorRemover({
  source,
  keying,
  onChange,
}: LogoColorRemoverProps) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [previewDims, setPreviewDims] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !source) {
      setPreviewDims(null);
      return;
    }
    const sw = source.imageData.width;
    const sh = source.imageData.height;
    const scale = PREVIEW_MAX / Math.max(sw, sh);
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    canvas.width = dw;
    canvas.height = dh;
    setPreviewDims({ w: dw, h: dh });
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawChecker(ctx, dw, dh);

    const offscreen = document.createElement('canvas');
    offscreen.width = sw;
    offscreen.height = sh;
    const octx = offscreen.getContext('2d');
    if (!octx) return;
    const next = octx.createImageData(sw, sh);
    next.data.set(source.imageData.data);
    if (keying) {
      processPixels(next.data, keying);
    }
    octx.putImageData(next, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(offscreen, 0, 0, dw, dh);
  }, [source, keying]);

  if (!source) return null;

  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas || !source || !previewDims) return;
    const rect = canvas.getBoundingClientRect();
    const cssX = e.clientX - rect.left;
    const cssY = e.clientY - rect.top;
    const sx = (cssX / rect.width) * source.imageData.width;
    const sy = (cssY / rect.height) * source.imageData.height;
    const color = pickColorFromSource(source, sx, sy);
    onChange({
      color,
      tolerance: keying?.tolerance ?? KEYING_DEFAULTS.tolerance,
      softness: keying?.softness ?? KEYING_DEFAULTS.softness,
    });
  }

  function updateTolerance(v: number) {
    if (!keying) return;
    onChange({ ...keying, tolerance: v });
  }

  function updateSoftness(v: number) {
    if (!keying) return;
    onChange({ ...keying, softness: v });
  }

  function reset() {
    onChange(null);
  }

  return (
    <div className="keying-panel">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong style={{ fontSize: 13 }}>{t('brand.logo.keying.title')}</strong>
        {keying && (
          <button type="button" className="ghost danger-text" onClick={reset}>
            {t('brand.logo.keying.reset')}
          </button>
        )}
      </div>

      <p className="helper" style={{ margin: 0 }}>
        {t('brand.logo.keying.instructions')}
      </p>

      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        style={{
          cursor: 'crosshair',
          display: 'block',
          width: previewDims ? `${previewDims.w}px` : 'auto',
          height: previewDims ? `${previewDims.h}px` : 'auto',
          maxWidth: '100%',
          borderRadius: 6,
          border: '1px solid var(--border)',
        }}
        aria-label={t('brand.logo.keying.title')}
      />

      <div className="row" style={{ gap: 8 }}>
        <span
          aria-hidden="true"
          style={{
            display: 'inline-block',
            width: 22,
            height: 22,
            borderRadius: 4,
            border: '1px solid var(--border-strong)',
            background: keying ? rgbToHex(keying.color) : 'transparent',
          }}
        />
        <span className="helper">
          {t('brand.logo.keying.picked')}:{' '}
          {keying ? rgbToHex(keying.color) : t('brand.logo.keying.notPicked')}
        </span>
      </div>

      <SliderField
        label={t('brand.logo.keying.tolerance')}
        value={keying?.tolerance ?? KEYING_DEFAULTS.tolerance}
        min={KEYING_DEFAULTS.minTolerance}
        max={KEYING_DEFAULTS.maxTolerance}
        onChange={updateTolerance}
        disabled={!keying}
      />
      <SliderField
        label={t('brand.logo.keying.softness')}
        value={keying?.softness ?? KEYING_DEFAULTS.softness}
        min={KEYING_DEFAULTS.minSoftness}
        max={KEYING_DEFAULTS.maxSoftness}
        onChange={updateSoftness}
        disabled={!keying}
      />
    </div>
  );
}

type SliderFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  disabled?: boolean;
};

function SliderField({ label, value, min, max, onChange, disabled }: SliderFieldProps) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>{label}</span>
        <span className="helper" style={{ textTransform: 'none' }}>
          {value}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        style={{ width: '100%' }}
      />
    </label>
  );
}
