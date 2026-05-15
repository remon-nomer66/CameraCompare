import { useEffect, useRef } from 'react';
import {
  compose,
  type BrandHeader as ComposeBrand,
  type ComposeRequest,
  type SlotData,
} from '../lib/compose';
import type { Locale } from '../config/i18n';
import type { GridMode, ImageAspect } from '../config/layout';
import type { LoadedImage } from '../lib/loadImage';
import type { SlotState } from './ImageSlot';
import type { BrandState } from './BrandHeader';

export type PreviewProps = {
  width: number;
  height: number;
  gridMode: GridMode;
  brand: BrandState;
  brandScale?: number;
  imageAspect?: ImageAspect;
  slots: SlotState[];
  locale: Locale;
};

function brandStateToCompose(brand: BrandState): ComposeBrand {
  if (brand.mode === 'text') {
    return brand.text.trim() ? { kind: 'text', text: brand.text } : { kind: 'none' };
  }
  return brand.processedImage
    ? { kind: 'logo', image: brand.processedImage.bitmap }
    : { kind: 'none' };
}

function slotStatesToSlots(slots: SlotState[]): SlotData[] {
  return slots.map((s) => ({
    image: s.image?.bitmap ?? null,
    overlayLabel: s.overlayLabel,
    bottomLabel: s.bottomLabel,
    overlayColor: s.overlayColor,
  }));
}

export function buildComposeRequest(
  props: PreviewProps,
): ComposeRequest {
  return {
    width: props.width,
    height: props.height,
    gridMode: props.gridMode,
    brand: brandStateToCompose(props.brand),
    brandScale: props.brandScale ?? 1,
    imageAspect: props.imageAspect ?? 'fill',
    slots: slotStatesToSlots(props.slots),
    locale: props.locale,
  };
}

export function Preview(props: PreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = props.width;
    canvas.height = props.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    const ready =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready
        : Promise.resolve();

    ready.then(() => {
      if (cancelled) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      compose(ctx, buildComposeRequest(props));
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    props.width,
    props.height,
    props.gridMode,
    props.locale,
    props.brand,
    props.brandScale,
    props.imageAspect,
    props.slots,
  ]);

  return (
    <div className="preview-area">
      <canvas ref={canvasRef} aria-label="Preview" />
    </div>
  );
}

export type { LoadedImage };
