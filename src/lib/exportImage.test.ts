import { describe, expect, it } from 'vitest';
import {
  buildFileName,
  defaultQualityFor,
  extensionFor,
  mimeFor,
} from './exportImage';

describe('exportImage helpers', () => {
  it('maps formats to correct MIME types', () => {
    expect(mimeFor('jpeg')).toBe('image/jpeg');
    expect(mimeFor('png')).toBe('image/png');
    expect(mimeFor('webp')).toBe('image/webp');
  });

  it('maps formats to correct file extensions', () => {
    expect(extensionFor('jpeg')).toBe('jpg');
    expect(extensionFor('png')).toBe('png');
    expect(extensionFor('webp')).toBe('webp');
  });

  it('returns no quality for png', () => {
    expect(defaultQualityFor('png')).toBeUndefined();
    expect(defaultQualityFor('jpeg')).toBeGreaterThan(0);
    expect(defaultQualityFor('webp')).toBeGreaterThan(0);
  });

  it('builds a timestamped filename', () => {
    const fixed = new Date(2026, 4, 15, 14, 30, 45);
    expect(buildFileName('jpeg', fixed)).toBe('cameracompare-20260515-143045.jpg');
    expect(buildFileName('png', fixed)).toBe('cameracompare-20260515-143045.png');
    expect(buildFileName('webp', fixed)).toBe('cameracompare-20260515-143045.webp');
  });
});
