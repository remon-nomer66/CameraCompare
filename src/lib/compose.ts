import {
  COLORS,
  DISCLAIMER_TEXT_EN,
  DISCLAIMER_TEXT_JA,
  FONT_STACK_LATIN,
  type ImageAspect,
  LAYOUT_RATIOS,
  MAX_BRAND_TEXT_LENGTH,
  MAX_LABEL_LENGTH,
  type GridMode,
  type OverlayColor,
} from '../config/layout';
import type { Locale } from '../config/i18n';

export type BrandHeader =
  | { kind: 'none' }
  | { kind: 'text'; text: string }
  | { kind: 'logo'; image: ImageBitmap };

export type SlotData = {
  image: ImageBitmap | null;
  overlayLabel: string;
  bottomLabel: string;
  overlayColor: OverlayColor;
};

export type ComposeRequest = {
  width: number;
  height: number;
  gridMode: GridMode;
  brand: BrandHeader;
  brandScale?: number;
  imageAspect?: ImageAspect;
  slots: readonly SlotData[];
  locale: Locale;
  background?: string;
};

type Rect = { x: number; y: number; width: number; height: number };

export type ComposedLayout = {
  brandRect: Rect;
  slotRects: Rect[];
  bottomLabelRects: Rect[];
  disclaimerRect: Rect;
};

function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
}

export function computeLayout(
  width: number,
  height: number,
  gridMode: GridMode,
  hasBrand: boolean,
  brandScale: number = 1,
  imageAspect: ImageAspect = 'fill',
): ComposedLayout {
  const verticalPadding = Math.round(height * LAYOUT_RATIOS.verticalPaddingRatio);
  const horizontalSafePadding = Math.round(width * LAYOUT_RATIOS.horizontalSafePaddingRatio);
  const brandHeight = hasBrand
    ? Math.round(height * LAYOUT_RATIOS.brandHeaderHeightRatio * brandScale)
    : 0;
  const brandBottomGap = hasBrand
    ? Math.round(height * LAYOUT_RATIOS.brandBottomGapRatio)
    : 0;
  const disclaimerHeight = Math.round(height * LAYOUT_RATIOS.disclaimerHeightRatio);
  const disclaimerTopGap = Math.round(height * LAYOUT_RATIOS.disclaimerTopGapRatio);
  const bottomLabelHeight = Math.round(height * LAYOUT_RATIOS.bottomLabelHeightRatio);
  const bottomLabelTopGap = Math.round(height * LAYOUT_RATIOS.bottomLabelTopGapRatio);
  const interSlotGap = Math.round(width * LAYOUT_RATIOS.interSlotGapRatio);
  const rowGap = Math.round(height * LAYOUT_RATIOS.rowGapRatio);

  const brandRect: Rect = {
    x: horizontalSafePadding,
    y: verticalPadding,
    width: width - horizontalSafePadding * 2,
    height: brandHeight,
  };

  const disclaimerRect: Rect = {
    x: horizontalSafePadding,
    y: height - verticalPadding - disclaimerHeight,
    width: width - horizontalSafePadding * 2,
    height: disclaimerHeight,
  };

  const slotsTop = verticalPadding + brandHeight + brandBottomGap;
  const slotsBottom = disclaimerRect.y - disclaimerTopGap;
  const slotsAreaHeight = slotsBottom - slotsTop;

  const slotRects: Rect[] = [];
  const bottomLabelRects: Rect[] = [];

  const cellWidth = Math.floor((width - interSlotGap) / 2);
  const rightWidth = width - interSlotGap - cellWidth;
  const widths = [cellWidth, rightWidth];
  const refWidth = Math.min(cellWidth, rightWidth);
  const isFill = imageAspect === 'fill';

  if (gridMode === 'pair') {
    const maxImageHeight = slotsAreaHeight - bottomLabelHeight - bottomLabelTopGap;
    let imageHeight: number;
    if (isFill) {
      imageHeight = maxImageHeight;
    } else {
      const desired = Math.round(refWidth / (imageAspect as number));
      imageHeight = Math.max(0, Math.min(desired, maxImageHeight));
    }
    const blockHeight = imageHeight + bottomLabelTopGap + bottomLabelHeight;
    const verticalOffset = Math.max(0, Math.round((slotsAreaHeight - blockHeight) / 2));
    const imageY = slotsTop + verticalOffset;

    let cursorX = 0;
    for (let i = 0; i < 2; i++) {
      const w = widths[i]!;
      const slot: Rect = { x: cursorX, y: imageY, width: w, height: imageHeight };
      slotRects.push(slot);
      bottomLabelRects.push({
        x: cursorX,
        y: slot.y + slot.height + bottomLabelTopGap,
        width: w,
        height: bottomLabelHeight,
      });
      cursorX += w + interSlotGap;
    }
  } else {
    const maxRowImageHeight =
      Math.floor((slotsAreaHeight - rowGap) / 2) - bottomLabelHeight - bottomLabelTopGap;
    let rowImageHeight: number;
    if (isFill) {
      rowImageHeight = maxRowImageHeight;
    } else {
      const desired = Math.round(refWidth / (imageAspect as number));
      rowImageHeight = Math.max(0, Math.min(desired, maxRowImageHeight));
    }
    const rowBlockHeight = rowImageHeight + bottomLabelTopGap + bottomLabelHeight;
    const totalBlockHeight = rowBlockHeight * 2 + rowGap;
    const verticalOffset = Math.max(0, Math.round((slotsAreaHeight - totalBlockHeight) / 2));
    const topRowY = slotsTop + verticalOffset;

    for (let row = 0; row < 2; row++) {
      let cursorX = 0;
      const rowY = topRowY + row * (rowBlockHeight + rowGap);
      for (let col = 0; col < 2; col++) {
        const w = widths[col]!;
        const slot: Rect = { x: cursorX, y: rowY, width: w, height: rowImageHeight };
        slotRects.push(slot);
        bottomLabelRects.push({
          x: cursorX,
          y: slot.y + slot.height + bottomLabelTopGap,
          width: w,
          height: bottomLabelHeight,
        });
        cursorX += w + interSlotGap;
      }
    }
  }

  return { brandRect, slotRects, bottomLabelRects, disclaimerRect };
}

export function aspectFits(
  presetWidth: number,
  presetHeight: number,
  gridMode: GridMode,
  imageAspect: ImageAspect,
  hasBrand: boolean = true,
  brandScale: number = 1,
): boolean {
  if (imageAspect === 'fill') return true;
  const cellWidth = Math.floor(presetWidth / 2);
  const desiredHeight = cellWidth / (imageAspect as number);
  const verticalPadding = presetHeight * LAYOUT_RATIOS.verticalPaddingRatio;
  const brandHeight = hasBrand
    ? presetHeight * LAYOUT_RATIOS.brandHeaderHeightRatio * brandScale
    : 0;
  const brandBottomGap = hasBrand ? presetHeight * LAYOUT_RATIOS.brandBottomGapRatio : 0;
  const disclaimerHeight = presetHeight * LAYOUT_RATIOS.disclaimerHeightRatio;
  const disclaimerTopGap = presetHeight * LAYOUT_RATIOS.disclaimerTopGapRatio;
  const bottomLabelHeight = presetHeight * LAYOUT_RATIOS.bottomLabelHeightRatio;
  const bottomLabelTopGap = presetHeight * LAYOUT_RATIOS.bottomLabelTopGapRatio;
  const rowGap = presetHeight * LAYOUT_RATIOS.rowGapRatio;

  const chrome =
    verticalPadding * 2 + brandHeight + brandBottomGap + disclaimerHeight + disclaimerTopGap;
  if (gridMode === 'pair') {
    return desiredHeight + bottomLabelTopGap + bottomLabelHeight + chrome <= presetHeight + 1;
  }
  return (
    desiredHeight * 2 +
      (bottomLabelTopGap + bottomLabelHeight) * 2 +
      rowGap +
      chrome <=
    presetHeight + 1
  );
}

function fillBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  background: string,
): void {
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: ImageBitmap,
  rect: Rect,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.width, rect.height);
  ctx.clip();

  const imageRatio = image.width / image.height;
  const rectRatio = rect.width / rect.height;

  let drawWidth: number;
  let drawHeight: number;
  let drawX: number;
  let drawY: number;

  if (imageRatio > rectRatio) {
    drawHeight = rect.height;
    drawWidth = drawHeight * imageRatio;
    drawX = rect.x - (drawWidth - rect.width) / 2;
    drawY = rect.y;
  } else {
    drawWidth = rect.width;
    drawHeight = drawWidth / imageRatio;
    drawX = rect.x;
    drawY = rect.y - (drawHeight - rect.height) / 2;
  }

  ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
  ctx.restore();
}

function drawContain(
  ctx: CanvasRenderingContext2D,
  image: ImageBitmap,
  rect: Rect,
): void {
  const imageRatio = image.width / image.height;
  const rectRatio = rect.width / rect.height;

  let drawWidth: number;
  let drawHeight: number;
  if (imageRatio > rectRatio) {
    drawWidth = rect.width;
    drawHeight = drawWidth / imageRatio;
  } else {
    drawHeight = rect.height;
    drawWidth = drawHeight * imageRatio;
  }
  const drawX = rect.x + (rect.width - drawWidth) / 2;
  const drawY = rect.y + (rect.height - drawHeight) / 2;

  ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
}

function drawPlaceholder(ctx: CanvasRenderingContext2D, rect: Rect): void {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = Math.max(2, rect.width * 0.004);
  ctx.setLineDash([rect.width * 0.02, rect.width * 0.02]);
  ctx.strokeRect(
    rect.x + 1,
    rect.y + 1,
    Math.max(0, rect.width - 2),
    Math.max(0, rect.height - 2),
  );
  ctx.restore();
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontFamily: string,
  weight: number,
  maxWidth: number,
  maxHeight: number,
): number {
  let size = Math.floor(maxHeight);
  for (; size >= 8; size--) {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    const metrics = ctx.measureText(text);
    if (metrics.width <= maxWidth) return size;
  }
  return 8;
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  rect: Rect,
  options: {
    color: string;
    fontFamily?: string;
    weight?: number;
    maxFontRatio?: number;
  },
): void {
  if (!text) return;
  const padding = Math.round(rect.height * 0.18);
  const maxHeight = Math.round(rect.height * (options.maxFontRatio ?? 0.7));
  const fontSize = fitFontSize(
    ctx,
    text,
    options.fontFamily ?? FONT_STACK_LATIN,
    options.weight ?? 600,
    rect.width - padding * 2,
    maxHeight,
  );
  ctx.save();
  ctx.font = `${options.weight ?? 600} ${fontSize}px ${options.fontFamily ?? FONT_STACK_LATIN}`;
  ctx.fillStyle = options.color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(text, rect.x + rect.width / 2, rect.y + rect.height / 2);
  ctx.restore();
}

function overlayIdealFontSize(slotRects: Rect[]): number {
  const minImageHeight = Math.min(...slotRects.map((r) => r.height));
  const minImageWidth = Math.min(...slotRects.map((r) => r.width));
  const heightDriven = minImageHeight * LAYOUT_RATIOS.overlayHeightRatio * 1.0;
  const widthDriven = minImageWidth * LAYOUT_RATIOS.overlayHeightRatio * 0.85;
  return Math.max(12, Math.round(Math.max(heightDriven, widthDriven)));
}

function overlaySidePaddingFor(rect: Rect): number {
  return Math.max(8, Math.round(rect.width * LAYOUT_RATIOS.overlayPaddingRatio * 2));
}

function computeUnifiedOverlayFontSize(
  ctx: CanvasRenderingContext2D,
  slots: readonly SlotData[],
  slotRects: Rect[],
): number {
  let fontSize = overlayIdealFontSize(slotRects);
  for (let i = 0; i < slots.length; i++) {
    const label = truncate(slots[i]?.overlayLabel.trim() ?? '', MAX_LABEL_LENGTH);
    if (!label) continue;
    const rect = slotRects[i];
    if (!rect) continue;
    const maxWidth = rect.width - overlaySidePaddingFor(rect) * 2;
    while (fontSize > 10) {
      ctx.font = `600 ${fontSize}px ${FONT_STACK_LATIN}`;
      if (ctx.measureText(label).width <= maxWidth) break;
      fontSize -= 1;
    }
  }
  return Math.max(10, fontSize);
}

function drawOverlayLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  imageRect: Rect,
  fontSize: number,
  color: OverlayColor,
): void {
  const trimmed = truncate(text.trim(), MAX_LABEL_LENGTH);
  if (!trimmed) return;

  const topInset = Math.max(
    Math.round(fontSize * 0.8),
    Math.round(imageRect.height * 0.045),
  );
  const isWhite = color === 'white';

  ctx.save();
  ctx.font = `600 ${fontSize}px ${FONT_STACK_LATIN}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  ctx.shadowColor = isWhite ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.55)';
  ctx.shadowBlur = Math.max(2, Math.round(fontSize * 0.16));
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = isWhite ? '#ffffff' : '#000000';
  ctx.fillText(trimmed, imageRect.x + imageRect.width / 2, imageRect.y + topInset);
  ctx.restore();
}

function drawBottomLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  labelRect: Rect,
  gridMode: GridMode,
): void {
  const trimmed = truncate(text.trim(), MAX_LABEL_LENGTH);
  if (!trimmed) return;
  drawCenteredText(ctx, trimmed, labelRect, {
    color: COLORS.foreground,
    weight: gridMode === 'pair' ? 600 : 500,
    maxFontRatio: 0.62,
  });
}

function drawBrand(
  ctx: CanvasRenderingContext2D,
  brand: BrandHeader,
  rect: Rect,
): void {
  if (brand.kind === 'none') return;
  if (brand.kind === 'text') {
    const text = truncate(brand.text.trim(), MAX_BRAND_TEXT_LENGTH);
    if (!text) return;
    drawCenteredText(ctx, text, rect, {
      color: COLORS.foreground,
      weight: 800,
      maxFontRatio: 0.78,
    });
    return;
  }
  drawContain(ctx, brand.image, rect);
}

function drawDisclaimer(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  locale: Locale,
): void {
  const text = locale === 'ja' ? DISCLAIMER_TEXT_JA : DISCLAIMER_TEXT_EN;
  drawCenteredText(ctx, text, rect, {
    color: COLORS.disclaimerForeground,
    weight: 500,
    maxFontRatio: 0.6,
  });
}

export function compose(
  ctx: CanvasRenderingContext2D,
  request: ComposeRequest,
): ComposedLayout {
  const { width, height } = request;
  const background = request.background ?? COLORS.background;
  fillBackground(ctx, width, height, background);

  const hasBrand = request.brand.kind !== 'none';
  const layout = computeLayout(
    width,
    height,
    request.gridMode,
    hasBrand,
    request.brandScale ?? 1,
    request.imageAspect ?? 'fill',
  );

  if (hasBrand) {
    drawBrand(ctx, request.brand, layout.brandRect);
  }

  const slotCount = request.gridMode === 'pair' ? 2 : 4;
  const visibleSlots = request.slots.slice(0, slotCount);
  const visibleSlotRects = layout.slotRects.slice(0, slotCount);
  const overlayFontSize = computeUnifiedOverlayFontSize(
    ctx,
    visibleSlots,
    visibleSlotRects,
  );

  for (let i = 0; i < slotCount; i++) {
    const slot = request.slots[i];
    const rect = layout.slotRects[i];
    const labelRect = layout.bottomLabelRects[i];
    if (!rect || !labelRect) continue;
    if (slot?.image) {
      drawCover(ctx, slot.image, rect);
    } else {
      drawPlaceholder(ctx, rect);
    }
    if (slot) {
      drawOverlayLabel(
        ctx,
        slot.overlayLabel,
        rect,
        overlayFontSize,
        slot.overlayColor,
      );
      drawBottomLabel(ctx, slot.bottomLabel, labelRect, request.gridMode);
    }
  }

  drawDisclaimer(ctx, layout.disclaimerRect, request.locale);
  return layout;
}

export function composeToCanvas(request: ComposeRequest): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = request.width;
  canvas.height = request.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context is not available');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  compose(ctx, request);
  return canvas;
}

export const __testing__ = { truncate };
