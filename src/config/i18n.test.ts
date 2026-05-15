import { describe, expect, it } from 'vitest';
import { messages, t } from './i18n';

describe('i18n', () => {
  it('exposes the same set of keys for every supported locale', () => {
    const jaKeys = Object.keys(messages.ja).sort();
    const enKeys = Object.keys(messages.en).sort();
    expect(enKeys).toEqual(jaKeys);
  });

  it('returns the message for a known key', () => {
    expect(t('ja', 'app.title')).toBe('CameraCompare');
    expect(t('en', 'app.title')).toBe('CameraCompare');
  });

  it('falls back to the key when missing', () => {
    expect(t('ja', 'does.not.exist')).toBe('does.not.exist');
  });
});
