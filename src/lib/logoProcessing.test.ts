import { describe, expect, it } from 'vitest';
import {
  colorDistance,
  pixelAt,
  processPixels,
  rgbToHex,
} from './logoProcessing';

describe('colorDistance', () => {
  it('returns 0 for identical colors', () => {
    expect(colorDistance({ r: 10, g: 20, b: 30 }, { r: 10, g: 20, b: 30 })).toBe(0);
  });

  it('returns expected Euclidean distance', () => {
    const d = colorDistance({ r: 0, g: 0, b: 0 }, { r: 3, g: 4, b: 0 });
    expect(d).toBeCloseTo(5, 5);
  });
});

describe('rgbToHex', () => {
  it('formats a 6-digit lowercase hex with leading hash', () => {
    expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
    expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#ffffff');
    expect(rgbToHex({ r: 17, g: 34, b: 51 })).toBe('#112233');
  });
});

describe('pixelAt', () => {
  it('reads RGB at the given coordinates', () => {
    const w = 2;
    const data = new Uint8ClampedArray([
      // (0,0) = red
      255, 0, 0, 255,
      // (1,0) = green
      0, 255, 0, 255,
      // (0,1) = blue
      0, 0, 255, 255,
      // (1,1) = white
      255, 255, 255, 255,
    ]);
    expect(pixelAt(data, w, 0, 0)).toEqual({ r: 255, g: 0, b: 0 });
    expect(pixelAt(data, w, 1, 0)).toEqual({ r: 0, g: 255, b: 0 });
    expect(pixelAt(data, w, 0, 1)).toEqual({ r: 0, g: 0, b: 255 });
    expect(pixelAt(data, w, 1, 1)).toEqual({ r: 255, g: 255, b: 255 });
  });
});

describe('processPixels', () => {
  function build(rgbList: number[][]): Uint8ClampedArray {
    const arr = new Uint8ClampedArray(rgbList.length * 4);
    rgbList.forEach(([r, g, b], i) => {
      arr[i * 4] = r!;
      arr[i * 4 + 1] = g!;
      arr[i * 4 + 2] = b!;
      arr[i * 4 + 3] = 255;
    });
    return arr;
  }

  it('zeroes alpha for pixels within tolerance of target color', () => {
    const pixels = build([
      [255, 255, 255],
      [254, 254, 254],
      [0, 0, 0],
    ]);
    processPixels(pixels, {
      color: { r: 255, g: 255, b: 255 },
      tolerance: 5,
      softness: 0,
    });
    expect(pixels[3]).toBe(0);
    expect(pixels[7]).toBe(0);
    expect(pixels[11]).toBe(255);
  });

  it('applies linear softness falloff beyond tolerance', () => {
    const pixels = build([
      [250, 250, 250], // distance ~8.66
    ]);
    processPixels(pixels, {
      color: { r: 255, g: 255, b: 255 },
      tolerance: 0,
      softness: 20,
    });
    const a = pixels[3]!;
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(255);
  });

  it('leaves pixels outside tolerance + softness untouched', () => {
    const pixels = build([
      [0, 0, 0],
    ]);
    processPixels(pixels, {
      color: { r: 255, g: 255, b: 255 },
      tolerance: 10,
      softness: 10,
    });
    expect(pixels[3]).toBe(255);
  });

  it('handles zero softness as a hard threshold', () => {
    const pixels = build([
      [255, 255, 255],
      [200, 200, 200],
    ]);
    processPixels(pixels, {
      color: { r: 255, g: 255, b: 255 },
      tolerance: 10,
      softness: 0,
    });
    expect(pixels[3]).toBe(0);
    expect(pixels[7]).toBe(255);
  });
});
