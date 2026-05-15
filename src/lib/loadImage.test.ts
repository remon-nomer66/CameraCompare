import { describe, expect, it } from 'vitest';
import { isHeic } from './loadImage';

describe('isHeic', () => {
  it('returns true for heic mime types', () => {
    expect(isHeic(new Blob([], { type: 'image/heic' }))).toBe(true);
    expect(isHeic(new Blob([], { type: 'image/heif' }))).toBe(true);
    expect(isHeic(new Blob([], { type: 'image/HEIC' }))).toBe(true);
  });

  it('returns true for .heic or .heif file names', () => {
    const heic = new File([], 'photo.heic', { type: '' });
    const heif = new File([], 'photo.HEIF', { type: '' });
    expect(isHeic(heic)).toBe(true);
    expect(isHeic(heif)).toBe(true);
  });

  it('returns false for regular images', () => {
    const jpg = new File([], 'photo.jpg', { type: 'image/jpeg' });
    const png = new File([], 'photo.png', { type: 'image/png' });
    expect(isHeic(jpg)).toBe(false);
    expect(isHeic(png)).toBe(false);
  });
});
