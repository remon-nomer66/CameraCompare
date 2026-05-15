export type RGB = { r: number; g: number; b: number };

export type KeyingParams = {
  color: RGB;
  tolerance: number;
  softness: number;
};

export const KEYING_DEFAULTS = {
  tolerance: 30,
  softness: 20,
  minTolerance: 0,
  maxTolerance: 180,
  minSoftness: 0,
  maxSoftness: 120,
} as const;

const SQRT3 = Math.sqrt(3);
export const MAX_RGB_DISTANCE = 255 * SQRT3;

export function colorDistance(a: RGB, b: RGB): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

export function rgbToHex(c: RGB): string {
  const hex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${hex(c.r)}${hex(c.g)}${hex(c.b)}`;
}

export function pixelAt(
  pixels: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
): RGB {
  const i = (y * width + x) * 4;
  return { r: pixels[i]!, g: pixels[i + 1]!, b: pixels[i + 2]! };
}

export function processPixels(
  pixels: Uint8ClampedArray,
  params: KeyingParams,
): void {
  const { color, tolerance, softness } = params;
  const fadeEnd = tolerance + Math.max(0, softness);
  for (let i = 0; i < pixels.length; i += 4) {
    const dr = pixels[i]! - color.r;
    const dg = pixels[i + 1]! - color.g;
    const db = pixels[i + 2]! - color.b;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (dist <= tolerance) {
      pixels[i + 3] = 0;
      continue;
    }
    if (softness > 0 && dist < fadeEnd) {
      const t = (dist - tolerance) / softness;
      pixels[i + 3] = Math.round(pixels[i + 3]! * t);
    }
  }
}

function getCanvasContext(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('2D canvas context is not available');
  }
  return { canvas, ctx };
}

export type LogoSource = {
  bitmap: ImageBitmap;
  imageData: ImageData;
};

export async function loadLogoSource(blob: Blob): Promise<LogoSource> {
  const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  const { ctx } = getCanvasContext(bitmap.width, bitmap.height);
  ctx.drawImage(bitmap, 0, 0);
  const imageData = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
  return { bitmap, imageData };
}

export async function applyKeying(
  source: LogoSource,
  params: KeyingParams | null,
): Promise<ImageBitmap> {
  if (!params) {
    return source.bitmap;
  }
  const { canvas, ctx } = getCanvasContext(source.bitmap.width, source.bitmap.height);
  const next = ctx.createImageData(source.imageData.width, source.imageData.height);
  next.data.set(source.imageData.data);
  processPixels(next.data, params);
  ctx.putImageData(next, 0, 0);
  return await createImageBitmap(canvas);
}

export function pickColorFromSource(
  source: LogoSource,
  x: number,
  y: number,
): RGB {
  const clampedX = Math.max(0, Math.min(source.imageData.width - 1, Math.round(x)));
  const clampedY = Math.max(0, Math.min(source.imageData.height - 1, Math.round(y)));
  return pixelAt(source.imageData.data, source.imageData.width, clampedX, clampedY);
}
